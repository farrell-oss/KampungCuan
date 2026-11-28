-- =====================================================================
-- Kampung Cuan v10: provinsi dibagi menjadi desa, alun-alun taman, antrean saat ramai,
-- kavling pemain tidak aktif 30 hari dilepas, modal awal Rp200rb, hadiah juara baru,
-- model toko (diamond) & skin edisi terbatas per bulan, reset akun testing.
-- Aman dijalankan ulang. Data pemain tidak terhapus.
-- =====================================================================

-- ---------- 1. Kolom & pengaturan ----------
alter table public.players add column if not exists village int not null default 1;
alter table public.players add column if not exists closed boolean not null default false;
alter table public.players add column if not exists closed_at timestamptz;
alter table public.players add column if not exists last_seen timestamptz;
alter table public.players alter column money set default 200000;
alter table public.players alter column diamonds set default 0;

create table if not exists public.app_config (key text primary key, value text);
alter table public.app_config enable row level security;
create or replace function public.cfg_int(k text, d int) returns int language sql stable security definer set search_path = public as $$
  select coalesce((select value::int from app_config where key = k and value ~ '^[0-9]+$'), d)
$$;
-- Ubah angka ini kapan saja lewat tabel app_config (tanpa update kode):
--   online_cap_village (400), online_cap_province (3000), inactive_days (30)

-- ---------- 2. Peta desa: kavling sah = sama persis dengan peta di game ----------
create or replace function public.valid_plot(p int) returns boolean language sql immutable as $$
  select p between 0 and 2400
     and (p % 49) % 6 <> 3 and (p / 49) % 6 <> 3                                  -- bukan jalan
     and not ((p % 49) between 16 and 32 and (p / 49) between 16 and 32)          -- bukan alun-alun
     and ((p % 49) + (p / 49)) % 2 = 0
     and ((p % 49) % 6 in (2, 4) or (p / 49) % 6 in (2, 4))                       -- menempel jalan
$$;
create or replace function public.village_capacity() returns int language sql immutable as $$
  select count(*)::int from generate_series(0, 2400) g where valid_plot(g)
$$;

-- kavling unik per provinsi + desa (toko yang ditutup sementara tidak memakan kavling)
drop index if exists public.players_prov_plot_key;
create unique index if not exists players_prov_village_plot on public.players(province, village, plot) where not closed;
create index if not exists players_prov_village on public.players(province, village) where not closed;
create index if not exists players_prov_seen on public.players(province, last_seen);

-- toko yang kavlingnya sekarang menjadi taman alun-alun: ditutup sementara, progres aman
update public.players set closed = true, closed_at = now() where not closed and not valid_plot(plot);

-- ---------- 3. Toko tidak aktif 30 hari ditutup sementara ----------
create or replace function public.release_inactive(p_province text default null) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update players set closed = true, closed_at = now()
  where not closed and (p_province is null or province = p_province)
    and coalesce(last_seen, last_submit, created_at) < now() - make_interval(days => cfg_int('inactive_days', 30));
  get diagnostics n = row_count; return n;
end $$;
revoke all on function public.release_inactive(text) from public, anon, authenticated;

-- ---------- 4. Statistik desa & provinsi ----------
create or replace view public.village_stats with (security_invoker = true) as
  select province, village,
         count(*) filter (where not closed)::int as players,
         count(*) filter (where not closed and last_seen > now() - interval '10 minutes')::int as online,
         coalesce(sum(week_income) filter (where not closed and week_key = week_key_now()), 0)::bigint as week_income
  from public.players group by province, village;

drop view if exists public.server_stats;
create view public.server_stats with (security_invoker = true) as
  select p.province,
         count(*) filter (where not p.closed)::int as players,
         count(*) filter (where not p.closed and p.last_seen > now() - interval '10 minutes')::int as online,
         count(distinct p.village)::int as villages,
         count(*) filter (where not p.closed and p.lvl >= 10)::int as lv10,
         coalesce(sum(p.money) filter (where not p.closed), 0)::bigint as money,
         (select count(*) from kampung_projects k where k.province = p.province and k.done_at is not null)::int as projects_done,
         (select coalesce(max(idx) filter (where done_at is not null) + 1, 0) from kampung_projects k where k.province = p.province) as project_idx,
         (select raised from kampung_projects k where k.province = p.province and k.done_at is null order by idx limit 1) as project_raised
  from public.players p group by p.province;
grant select on public.village_stats, public.server_stats to anon, authenticated;

-- ---------- 5. Pilih desa otomatis ----------
create or replace function public.pick_village(p_province text) returns int
language plpgsql security definer set search_path = public as $$
declare v int; cap int := village_capacity(); ocap int := cfg_int('online_cap_village', 400);
begin
  if not valid_province(p_province) then raise exception 'Provinsi tidak valid'; end if;
  perform release_inactive(p_province);
  select s.village into v from village_stats s
   where s.province = p_province and s.players < cap and s.online < ocap order by s.village limit 1;
  if v is null then
    select coalesce(max(village), 0) + 1 into v from players where province = p_province;
  end if;
  return v;
end $$;
revoke all on function public.pick_village(text) from public;
grant execute on function public.pick_village(text) to anon, authenticated;

-- ---------- 6. Buka toko / buka lagi / pindah provinsi ----------
drop function if exists public.create_shop(text,int,text,text,text);
create or replace function public.create_shop(p_name text, p_plot int, p_biz text, p_ref text default '',
  p_province text default 'Jawa Barat', p_village int default null)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; uname text; v int; maxv int;
begin
  if auth.uid() is null then raise exception 'Belum login'; end if;
  if exists(select 1 from players where id = auth.uid()) then raise exception 'Kamu sudah punya toko'; end if;
  if p_biz not in ('kelontong','makan','kakilima') then raise exception 'Usaha tidak valid'; end if;
  if not valid_province(p_province) then raise exception 'Provinsi tidak valid'; end if;
  if not valid_plot(p_plot) then raise exception 'Kavling tidak valid'; end if;
  if length(trim(coalesce(p_name,''))) not between 3 and 24 then raise exception 'Nama toko 3–24 huruf'; end if;
  select coalesce(max(village), 0) into maxv from players where province = p_province;
  v := coalesce(p_village, pick_village(p_province));
  if v < 1 or v > maxv + 1 then raise exception 'Desa tidak valid'; end if;
  if (select count(*) from players where province = p_province and village = v and not closed) >= village_capacity() then
    raise exception 'Desa % penuh, pilih desa lain', v; end if;
  uname := lower(coalesce(auth.jwt() -> 'user_metadata' ->> 'username', ''));
  insert into players(id, username, name, province, village, plot, biz, owned, money, diamonds, code, last_seen)
    values (auth.uid(), nullif(uname,''), trim(p_name), p_province, v, p_plot, p_biz, array[p_biz], 200000, 0,
            'KC' || upper(substr(md5(auth.uid()::text), 1, 6)), now())
  returning * into r;
  return r;
exception when unique_violation then raise exception 'Kavling sudah diambil pemain lain';
end $$;

create or replace function public.reopen_shop(p_plot int, p_village int)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; maxv int;
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Belum punya toko'; end if;
  if not r.closed then raise exception 'Tokomu masih buka'; end if;
  if not valid_plot(p_plot) then raise exception 'Kavling tidak valid'; end if;
  select coalesce(max(village), 0) into maxv from players where province = r.province;
  if p_village < 1 or p_village > maxv + 1 then raise exception 'Desa tidak valid'; end if;
  if (select count(*) from players where province = r.province and village = p_village and not closed) >= village_capacity() then
    raise exception 'Desa % penuh, pilih desa lain', p_village; end if;
  update players set plot = p_plot, village = p_village, closed = false, closed_at = null, last_seen = now()
  where id = auth.uid() returning * into r;
  return r;
exception when unique_violation then raise exception 'Kavling sudah diambil pemain lain';
end $$;

drop function if exists public.relocate_shop(text,int,text,text);
create or replace function public.relocate_shop(p_name text, p_plot int, p_biz text, p_province text, p_village int default null)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; v int; maxv int;
begin
  if not valid_province(p_province) then raise exception 'Provinsi tidak valid'; end if;
  if p_biz not in ('kelontong','makan','kakilima') then raise exception 'Usaha tidak valid'; end if;
  if not valid_plot(p_plot) then raise exception 'Kavling tidak valid'; end if;
  select coalesce(max(village), 0) into maxv from players where province = p_province and id <> auth.uid();
  v := coalesce(p_village, pick_village(p_province));
  if v < 1 or v > maxv + 1 then raise exception 'Desa tidak valid'; end if;
  if (select count(*) from players where province = p_province and village = v and not closed and id <> auth.uid()) >= village_capacity() then
    raise exception 'Desa % penuh, pilih desa lain', v; end if;
  update players set province = p_province, village = v, plot = p_plot, name = trim(p_name), biz = p_biz, owned = array[p_biz],
    money = 200000, lvl = 1, xp = 0, total_xp = 0, rating = 3, fans = 0, viral = 0, day = 1, last_submit = null, progress = null,
    week_income = 0, closed = false, closed_at = null, last_seen = now()
  where id = auth.uid() returning * into r;
  if not found then raise exception 'Belum punya toko'; end if;
  return r;
exception when unique_violation then raise exception 'Kavling sudah diambil pemain lain';
end $$;

revoke all on function public.create_shop(text,int,text,text,text,int), public.reopen_shop(int,int), public.relocate_shop(text,int,text,text,int) from public, anon;
grant execute on function public.create_shop(text,int,text,text,text,int), public.reopen_shop(int,int), public.relocate_shop(text,int,text,text,int) to authenticated;

-- ---------- 7. Antrean ringan saat satu provinsi sangat ramai ----------
create table if not exists public.queue_tickets (
  id uuid primary key default gen_random_uuid(), province text not null,
  created_at timestamptz not null default now(), last_ping timestamptz not null default now());
create index if not exists queue_tickets_prov on public.queue_tickets(province, created_at);
alter table public.queue_tickets enable row level security;   -- hanya lewat fungsi di bawah

create or replace function public.queue_check(p_province text, p_ticket uuid default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t uuid; c timestamptz; pos int; online int; cap int := cfg_int('online_cap_province', 3000);
begin
  if not valid_province(p_province) then raise exception 'Provinsi tidak valid'; end if;
  -- pemilik toko di provinsi ini tidak pernah antre
  if auth.uid() is not null and exists(select 1 from players where id = auth.uid() and province = p_province and not closed) then
    return jsonb_build_object('admitted', true); end if;
  delete from queue_tickets where last_ping < now() - interval '60 seconds';
  select count(*) into online from players where province = p_province and not closed and last_seen > now() - interval '10 minutes';
  if p_ticket is null and online < cap and not exists(select 1 from queue_tickets where province = p_province) then
    return jsonb_build_object('admitted', true, 'online', online); end if;
  select id, created_at into t, c from queue_tickets where id = p_ticket and province = p_province;
  if t is null then insert into queue_tickets(province) values (p_province) returning id, created_at into t, c;
  else update queue_tickets set last_ping = now() where id = t; end if;
  select count(*) + 1 into pos from queue_tickets where province = p_province and created_at < c;
  if online + pos <= cap then delete from queue_tickets where id = t; return jsonb_build_object('admitted', true, 'online', online); end if;
  return jsonb_build_object('admitted', false, 'position', pos, 'online', online, 'cap', cap, 'ticket', t);
end $$;
revoke all on function public.queue_check(text,uuid) from public;
grant execute on function public.queue_check(text,uuid) to anon, authenticated;

-- ---------- 8. Hadiah juara mingguan baru ----------
create or replace function public.close_week()
returns int language plpgsql security definer set search_path = public as $$
declare wk text := to_char(date_trunc('week', (now() at time zone 'Asia/Jakarta')) - interval '7 days', 'YYYY-MM-DD'); rec record; n int := 0; m bigint; dd int;
begin
  perform pg_advisory_xact_lock(hashtext('kc_close_week'));
  if exists(select 1 from weekly_winners where week = wk) then return 0; end if;
  for rec in select id, name, province, week_income, row_number() over (partition by province order by week_income desc) rk
             from players where week_key = wk and week_income > 0 and not closed loop
    if rec.rk > 100 then continue; end if;
    m := case when rec.rk = 1 then 10000000 when rec.rk = 2 then 7500000 when rec.rk = 3 then 5000000 when rec.rk <= 10 then 2000000 else 500000 end;
    dd := case when rec.rk = 1 then 250 when rec.rk = 2 then 150 when rec.rk = 3 then 100 when rec.rk <= 10 then 50 else 0 end;
    insert into weekly_winners(week, province, rank, player, name, income, money_prize, diamonds) values (wk, rec.province, rec.rk, rec.id, rec.name, rec.week_income, m, dd);
    update players set money = money + m, diamonds = diamonds + dd where id = rec.id; n := n + 1;
  end loop;
  if n = 0 then insert into weekly_winners(week, province, rank, player, name, income, money_prize, diamonds) values (wk, '-', 0, null, null, 0, 0, 0); end if;
  return n;
end $$;
revoke all on function public.close_week() from public, anon, authenticated;

-- ---------- 9. Model toko (diamond) & skin edisi terbatas ----------
create or replace function public.deco_price(p text) returns int language sql immutable as $$
  select case
    when p ~ '^skin_(0[1-9]|1[0-2])[ab]$' then 1000
    else case p
    when 'pot' then 0 when 'flower' then 0 when 'bench' then 0 when 'fence' then 0 when 'lamp' then 0
    when 'lampion' then 0 when 'lampuhias' then 0 when 'mural' then 0 when 'airmancur' then 0 when 'patungemas' then 0
    when 'flag' then 25 when 'cat' then 50 when 'umbrella' then 60 when 'cart' then 70 when 'neon' then 80
    when 'grosir_online' then 150 when 'promo_billboard' then 200
    when 'menu_toraja' then 150 when 'menu_tumpeng' then 150 when 'menu_seblakj' then 150
    when 'menu_hampers' then 400 when 'menu_iga' then 400 when 'menu_thaitea' then 400
    when 'menu_madu' then 800 when 'menu_kebuli' then 800 when 'menu_redvelvet' then 800
    when 'int_karpet' then 40 when 'int_marmer' then 60 when 'int_panel' then 50 when 'int_batik' then 80
    when 'int_ac' then 60 when 'int_lampu' then 30 when 'int_akuarium' then 50
    when 'model_ruko' then 150 when 'model_kontainer' then 250 when 'model_joglo' then 350 when 'model_kaca' then 500
    end end
$$;

create or replace function public.buy_item(p_item text)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; price int := deco_price(p_item); minlv int;
begin
  if price is null then raise exception 'Barang tidak dikenal'; end if;
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Buka toko dulu'; end if;
  if p_item = any(r.items) then raise exception 'Sudah dimiliki'; end if;
  -- skin edisi terbatas hanya bisa dibeli pada bulannya (waktu WIB)
  if p_item like 'skin\_%' and substr(p_item, 6, 2) <> to_char(now() at time zone 'Asia/Jakarta', 'MM') then
    raise exception 'Skin ini sudah tidak dijual'; end if;
  minlv := case when p_item in ('menu_toraja','menu_tumpeng','menu_seblakj') then 10
                when p_item in ('menu_hampers','menu_iga','menu_thaitea') then 20
                when p_item in ('menu_madu','menu_kebuli','menu_redvelvet') then 30 else 1 end;
  if r.lvl < minlv then raise exception 'Butuh level %', minlv; end if;
  if r.diamonds < price then raise exception 'Diamond kurang'; end if;
  update players set diamonds = diamonds - price, items = items || p_item where id = auth.uid() returning * into r;
  return r;
end $$;

create or replace function public.set_shop(p_shop jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare r public.players; d text; m text; sk text; ot int; nt int;
begin
  if length(p_shop::text) > 800 then raise exception 'Data terlalu besar'; end if;
  select * into r from players where id = auth.uid();
  if not found then raise exception 'Buka toko dulu'; end if;
  for d in select jsonb_array_elements_text(coalesce(p_shop->'decos','[]'::jsonb)) loop
    if deco_price(d) is null then raise exception 'Dekorasi tidak dikenal'; end if;
    if deco_price(d) > 0 and not (d = any(r.items)) then raise exception 'Dekorasi % belum dibeli', d; end if;
  end loop;
  m := coalesce(p_shop->>'model', 'warung');
  if m not in ('warung','ruko','kontainer','joglo','kaca') then raise exception 'Model toko tidak dikenal'; end if;
  if m <> 'warung' and not (('model_' || m) = any(r.items)) then raise exception 'Model toko belum dibeli'; end if;
  sk := nullif(p_shop->>'skin', '');
  if sk is not null and not (sk = any(r.items)) then raise exception 'Skin belum dimiliki'; end if;
  ot := coalesce((r.shop->>'tier')::int, 0); nt := coalesce((p_shop->>'tier')::int, 0);
  if nt < 0 or nt > 4 or nt > ot + 1 then raise exception 'Tingkat gedung tidak valid'; end if;
  if nt > ot and r.lvl < (array[1,5,12,20,30])[nt + 1] then raise exception 'Level belum cukup untuk renovasi'; end if;
  update players set shop = p_shop where id = auth.uid();
end $$;

-- ---------- 10. Reset akun testing (hanya project dengan app_config env = 'test') ----------
create or replace function public.dev_reset(p_full boolean default false)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players;
begin
  if coalesce((select value from app_config where key = 'env'), '') <> 'test' then
    raise exception 'Fitur testing tidak tersedia di server ini'; end if;
  delete from referral_claims where player = auth.uid();
  delete from player_devices where player = auth.uid();
  update weekly_winners set seen = true where player = auth.uid();
  if p_full then delete from players where id = auth.uid(); return null; end if;
  update players set money = 200000, diamonds = 0, lvl = 1, xp = 0, total_xp = 0, rating = 3, fans = 0, viral = 0, day = 1,
    items = '{}', owned = array[biz], progress = null, week_income = 0, last_submit = null, shop = null, referred_by = null,
    flags = 0, closed = false, closed_at = null, last_seen = now()
  where id = auth.uid() returning * into r;
  if not found then raise exception 'Belum punya toko'; end if;
  return r;
end $$;
revoke all on function public.dev_reset(boolean) from public, anon;
grant execute on function public.dev_reset(boolean) to authenticated;

-- Opsional (pg_cron): lepas kavling tidak aktif setiap hari 03.00 WIB. Tanpa ini tetap jalan otomatis
-- setiap kali ada pemain baru memilih desa.
-- select cron.schedule('kc-release-inactive', '0 20 * * *', $$ select public.release_inactive() $$);
