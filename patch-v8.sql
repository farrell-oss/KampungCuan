-- Kampung Cuan v8: status online & halaman peta, misi kampung (bersama satu server),
-- proyek pembangunan kampung (donasi + iuran kampung), dekorasi baru.

alter table public.players add column if not exists last_seen timestamptz;

create or replace function public.heartbeat() returns void language sql security definer set search_path = public as $$
  update players set last_seen = now() where id = auth.uid();
$$;
create or replace function public.save_progress(p jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if length(p::text) > 40000 then raise exception 'Data progres terlalu besar'; end if;
  update players set progress = p, last_seen = now() where id = auth.uid();
end $$;

-- Penjualan seluruh server per hari (untuk misi kampung)
create table if not exists public.server_daily (
  province text not null, day date not null, sold bigint not null default 0, income bigint not null default 0,
  primary key (province, day));
alter table public.server_daily enable row level security;
drop policy if exists "sd readable" on public.server_daily;
create policy "sd readable" on public.server_daily for select using (true);

-- Proyek pembangunan kampung per server
create table if not exists public.kampung_projects (
  province text not null, idx int not null, raised bigint not null default 0, done_at timestamptz,
  primary key (province, idx));
create table if not exists public.donations (
  id bigserial primary key, province text not null, idx int not null, player uuid references public.players(id) on delete set null,
  name text, amount bigint not null, created_at timestamptz not null default now());
alter table public.kampung_projects enable row level security;
alter table public.donations enable row level security;
drop policy if exists "kp readable" on public.kampung_projects;
create policy "kp readable" on public.kampung_projects for select using (true);
drop policy if exists "dn readable" on public.donations;
create policy "dn readable" on public.donations for select using (true);

create or replace function public.project_target(i int) returns bigint language sql immutable as $$
  select case i when 0 then 500000000 when 1 then 1000000000 when 2 then 2000000000 end
$$;
-- tambahkan dana ke proyek yang sedang berjalan di provinsi itu
create or replace function public.add_project_fund(p_province text, p_amount bigint, p_player uuid, p_name text)
returns void language plpgsql security definer set search_path = public as $$
declare cur int; tgt bigint; r record;
begin
  if p_amount <= 0 then return; end if;
  select coalesce(max(idx) filter (where done_at is not null) + 1, 0) into cur from kampung_projects where province = p_province;
  tgt := project_target(cur); if tgt is null then return; end if;
  insert into kampung_projects(province, idx, raised) values (p_province, cur, p_amount)
    on conflict (province, idx) do update set raised = kampung_projects.raised + p_amount
    returning * into r;
  if r.raised >= tgt and r.done_at is null then update kampung_projects set done_at = now() where province = p_province and idx = cur; end if;
  if p_player is not null then insert into donations(province, idx, player, name, amount) values (p_province, cur, p_player, p_name, p_amount); end if;
end $$;
revoke all on function public.add_project_fund(text,bigint,uuid,text) from public, anon, authenticated;

create or replace function public.donate(p_amount bigint)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players;
begin
  if p_amount < 10000 then raise exception 'Minimal sumbangan Rp 10.000'; end if;
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Buka toko dulu'; end if;
  if r.money < p_amount then raise exception 'Uang tersimpan belum cukup (tutup buku dulu supaya omzet hari ini masuk)'; end if;
  update players set money = money - p_amount where id = auth.uid() returning * into r;
  perform add_project_fund(r.province, p_amount, r.id, r.name);
  return r;
end $$;

create or replace view public.donor_board with (security_invoker = true) as
  select province, name, sum(amount)::bigint as total from public.donations group by province, player, name order by total desc;

create or replace view public.server_stats with (security_invoker = true) as
  select p.province, count(*)::int as players,
         count(*) filter (where p.last_seen > now() - interval '10 minutes')::int as online,
         (select count(*) from kampung_projects k where k.province = p.province and k.done_at is not null)::int as projects_done,
         (select coalesce(max(idx) filter (where done_at is not null) + 1, 0) from kampung_projects k where k.province = p.province) as project_idx,
         (select raised from kampung_projects k where k.province = p.province and k.done_at is null order by idx limit 1) as project_raised
  from public.players p group by p.province;

-- submit_day: + iuran kampung (p_tax) masuk ke proyek, + penjualan server harian
drop function if exists public.submit_day(bigint,bigint,int,int,numeric,int,numeric);
create or replace function public.submit_day(p_income bigint, p_cost bigint, p_sold int, p_xp int,
  p_rating numeric, p_fans int, p_viral numeric, p_tax bigint default 0)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; cap bigint; xcap int; l record; wk text := week_key_now(); d date := (now() at time zone 'Asia/Jakarta')::date;
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Toko belum dibuat'; end if;
  if r.last_submit is not null and now() - r.last_submit < interval '90 seconds' then
    raise exception 'Terlalu cepat. Satu hari game minimal 90 detik.'; end if;
  cap := (300 + r.fans * 3)::bigint * biz_max_base(r.biz) * 5 + 3500000;
  if p_income < 0 or p_cost < 0 or p_sold < 0 or p_tax < 0 then raise exception 'Angka tidak valid'; end if;
  if p_income > cap then raise exception 'Omzet tidak wajar, ditolak'; end if;
  if p_cost > r.money + p_income then raise exception 'Modal melebihi uang'; end if;
  if p_tax > p_cost then raise exception 'Iuran tidak valid'; end if;
  xcap := 4000 + p_sold * 6 + (p_income / 1000)::int;
  r.total_xp := r.total_xp + least(greatest(p_xp,0), xcap);
  select * into l from level_from_xp(r.total_xp);
  update players set
    money = money + p_income - p_cost, total_xp = r.total_xp, lvl = l.lvl, xp = l.rest,
    rating = least(5, greatest(1, p_rating)), fans = least(greatest(p_fans,0), r.fans + 40), viral = least(100, greatest(0, p_viral)),
    day = day + 1, last_submit = now(), last_seen = now(),
    week_income = case when week_key = wk then week_income + p_income else p_income end, week_key = wk
  where id = auth.uid() returning * into r;
  insert into server_daily(province, day, sold, income) values (r.province, d, p_sold, p_income)
    on conflict (province, day) do update set sold = server_daily.sold + p_sold, income = server_daily.income + p_income;
  perform add_project_fund(r.province, p_tax, null, null);
  return r;
end $$;

-- dekorasi baru (dibeli pakai uang/hadiah login) + perabot diamond
create or replace function public.deco_price(p text) returns int language sql immutable as $$
  select case p
    when 'pot' then 0 when 'flower' then 0 when 'bench' then 0 when 'fence' then 0 when 'lamp' then 0
    when 'lampion' then 0 when 'lampuhias' then 0 when 'mural' then 0 when 'airmancur' then 0 when 'patungemas' then 0
    when 'flag' then 25 when 'cat' then 50 when 'umbrella' then 60 when 'cart' then 70 when 'neon' then 80
    when 'grosir_online' then 150 when 'promo_billboard' then 200
    when 'menu_toraja' then 100 when 'menu_hampers' then 150 when 'menu_tumpeng' then 120 when 'menu_iga' then 160
    when 'menu_seblakj' then 100 when 'menu_thaitea' then 120
    when 'int_karpet' then 40 when 'int_marmer' then 60 when 'int_panel' then 50 when 'int_batik' then 80
    when 'int_ac' then 60 when 'int_lampu' then 30 when 'int_akuarium' then 50
  end
$$;

grant select on public.server_daily, public.kampung_projects, public.donations, public.donor_board, public.server_stats to anon, authenticated;
revoke all on function public.heartbeat(), public.donate(bigint), public.submit_day(bigint,bigint,int,int,numeric,int,numeric,bigint) from anon;
grant execute on function public.heartbeat(), public.donate(bigint), public.submit_day(bigint,bigint,int,int,numeric,int,numeric,bigint) to authenticated;
