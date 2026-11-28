-- =====================================================================
-- Kampung Cuan v9 — jalankan SEKALI di SQL Editor Supabase (publik & testing).
-- Isi: anti-cheat lebih ketat, top up Paket Pemula Rp10.000, menu diamond 3 tingkat,
-- hadiah peringkat mingguan otomatis, saran & kendala pemain, batas referal per perangkat,
-- dan akun testing (hanya aktif di project yang punya app_config env = 'test').
-- =====================================================================

-- ---------- 1. Harga jual tertinggi per usaha (dipakai batas omzet) ----------
create or replace function public.biz_max_base(b text) returns int language sql immutable as $$
  select case b when 'kelontong' then 160000 when 'makan' then 155000 when 'kakilima' then 150000 end
$$;

-- ---------- 2. Menu diamond 3 tingkat: 150 / 400 / 800 ----------
create or replace function public.deco_price(p text) returns int language sql immutable as $$
  select case p
    when 'pot' then 0 when 'flower' then 0 when 'bench' then 0 when 'fence' then 0 when 'lamp' then 0
    when 'lampion' then 0 when 'lampuhias' then 0 when 'mural' then 0 when 'airmancur' then 0 when 'patungemas' then 0
    when 'flag' then 25 when 'cat' then 50 when 'umbrella' then 60 when 'cart' then 70 when 'neon' then 80
    when 'grosir_online' then 150 when 'promo_billboard' then 200
    when 'menu_toraja' then 150 when 'menu_tumpeng' then 150 when 'menu_seblakj' then 150
    when 'menu_hampers' then 400 when 'menu_iga' then 400 when 'menu_thaitea' then 400
    when 'menu_madu' then 800 when 'menu_kebuli' then 800 when 'menu_redvelvet' then 800
    when 'int_karpet' then 40 when 'int_marmer' then 60 when 'int_panel' then 50 when 'int_batik' then 80
    when 'int_ac' then 60 when 'int_lampu' then 30 when 'int_akuarium' then 50
  end
$$;

create or replace function public.buy_item(p_item text)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; price int := deco_price(p_item); minlv int;
begin
  if price is null then raise exception 'Barang tidak dikenal'; end if;
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Buka toko dulu'; end if;
  if p_item = any(r.items) then raise exception 'Sudah dimiliki'; end if;
  minlv := case when p_item in ('menu_toraja','menu_tumpeng','menu_seblakj') then 10
                when p_item in ('menu_hampers','menu_iga','menu_thaitea') then 20
                when p_item in ('menu_madu','menu_kebuli','menu_redvelvet') then 30 else 1 end;
  if r.lvl < minlv then raise exception 'Butuh level %', minlv; end if;
  if r.diamonds < price then raise exception 'Diamond kurang'; end if;
  update players set diamonds = diamonds - price, items = items || p_item where id = auth.uid() returning * into r;
  return r;
end $$;

-- ---------- 3. Top up: Paket Pemula Rp10.000 = 💎250, top up pertama lainnya 2x ----------
create or replace function public.credit_topup(p_id text, p_code text, p_amount int, p_donator text, p_raw jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare pid uuid; dia int; first boolean;
begin
  if exists(select 1 from topups where id = p_id) then return 0; end if;
  select id into pid from players where code = upper(p_code);
  first := pid is not null and not exists(select 1 from topups where player = pid);
  dia := (p_amount / 1000) * 10;
  if p_amount >= 50000 then dia := dia + dia / 10; end if;
  if first then
    dia := dia * 2;
    if p_amount >= 10000 then dia := greatest(dia, 250); end if;   -- Paket Pemula
  end if;
  insert into topups(id, player, code, amount, diamonds, donator, raw) values (p_id, pid, upper(p_code), p_amount, dia, p_donator, p_raw);
  if pid is null then return -1; end if;
  update players set diamonds = diamonds + dia where id = pid;
  return dia;
end $$;
revoke all on function public.credit_topup(text,text,int,text,jsonb) from public, anon, authenticated;
grant execute on function public.credit_topup(text,text,int,text,jsonb) to service_role;

-- ---------- 4. Anti-cheat: submit_day lebih ketat + catatan kecurigaan ----------
alter table public.players add column if not exists flags int not null default 0;
create table if not exists public.cheat_log (
  id bigserial primary key, player uuid, at timestamptz default now(), reason text, data jsonb);
alter table public.cheat_log enable row level security;   -- tidak ada policy: hanya bisa dibaca dari dashboard

drop function if exists public.submit_day(bigint,bigint,int,int,numeric,int,numeric,bigint);
create or replace function public.submit_day(p_income bigint, p_cost bigint, p_sold int, p_xp int,
  p_rating numeric, p_fans int, p_viral numeric, p_tax bigint default 0, p_days int default 1)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; cap bigint; xcap int; l record; wk text := week_key_now(); d date := (now() at time zone 'Asia/Jakarta')::date;
        days int := least(greatest(coalesce(p_days,1),1),3); gap interval;
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Toko belum dibuat'; end if;
  gap := now() - coalesce(r.last_submit, now() - interval '1 day');
  -- 1 hari game = 5 menit nyata; toleransi 4 menit per hari yang dilaporkan
  if gap < make_interval(secs => 240 * days) then
    insert into cheat_log(player, reason, data) values (r.id, 'terlalu cepat', jsonb_build_object('gap', extract(epoch from gap), 'days', days, 'income', p_income));
    raise exception 'Terlalu cepat. Satu hari game minimal 4 menit.'; end if;
  if p_income < 0 or p_cost < 0 or p_sold < 0 or p_tax < 0 or p_xp < 0 then raise exception 'Angka tidak valid'; end if;
  if p_sold > 1500 * days then raise exception 'Jumlah terjual tidak wajar, ditolak'; end if;
  -- omzet maksimum = barang terjual x harga tertinggi x (inflasi, harga 160%, tip) + bonus misi/utang
  cap := p_sold::bigint * biz_max_base(r.biz) * 7 / 2 + 6000000::bigint * days;
  if p_income > cap then
    update players set flags = flags + 1 where id = r.id;
    insert into cheat_log(player, reason, data) values (r.id, 'omzet di atas batas', jsonb_build_object('income', p_income, 'cap', cap, 'sold', p_sold));
    raise exception 'Omzet tidak wajar, ditolak'; end if;
  if p_cost > r.money + p_income then raise exception 'Modal melebihi uang'; end if;
  if p_tax > p_cost then raise exception 'Iuran tidak valid'; end if;
  -- omzet besar tapi hampir tanpa modal = mencurigakan (dicatat, tidak ditolak)
  if p_income > 2000000 and p_cost < p_income / 10 then
    update players set flags = flags + 1 where id = r.id;
    insert into cheat_log(player, reason, data) values (r.id, 'modal terlalu kecil', jsonb_build_object('income', p_income, 'cost', p_cost));
  end if;
  xcap := 4000 * days + p_sold * 6 + (p_income / 1000)::int;
  r.total_xp := r.total_xp + least(p_xp, xcap);
  select * into l from level_from_xp(r.total_xp);
  update players set
    money = money + p_income - p_cost, total_xp = r.total_xp, lvl = l.lvl, xp = l.rest,
    rating = least(5, greatest(1, p_rating)), fans = least(greatest(p_fans,0), r.fans + 40 * days), viral = least(100, greatest(0, p_viral)),
    day = day + days, last_submit = now(), last_seen = now(),
    week_income = case when week_key = wk then week_income + p_income else p_income end, week_key = wk
  where id = auth.uid() returning * into r;
  insert into server_daily(province, day, sold, income) values (r.province, d, p_sold, p_income)
    on conflict (province, day) do update set sold = server_daily.sold + p_sold, income = server_daily.income + p_income;
  perform add_project_fund(r.province, p_tax, null, null);
  return r;
end $$;
revoke all on function public.submit_day(bigint,bigint,int,int,numeric,int,numeric,bigint,int) from public, anon;
grant execute on function public.submit_day(bigint,bigint,int,int,numeric,int,numeric,bigint,int) to authenticated;

-- ---------- 5. Hadiah peringkat mingguan: dibagikan otomatis saat pemain login ----------
create or replace function public.close_week()
returns int language plpgsql security definer set search_path = public as $$
declare wk text := to_char(date_trunc('week', (now() at time zone 'Asia/Jakarta')) - interval '7 days', 'YYYY-MM-DD'); rec record; n int := 0; m bigint; dd int;
begin
  perform pg_advisory_xact_lock(hashtext('kc_close_week'));
  if exists(select 1 from weekly_winners where week = wk) then return 0; end if;
  for rec in select id, name, province, week_income, row_number() over (partition by province order by week_income desc) rk
             from players where week_key = wk and week_income > 0 loop
    if rec.rk > 100 then continue; end if;
    m := case when rec.rk = 1 then 2000000 when rec.rk = 2 then 1500000 when rec.rk = 3 then 1000000 when rec.rk <= 10 then 500000 else 100000 end;
    dd := case when rec.rk = 1 then 100 when rec.rk = 2 then 60 when rec.rk = 3 then 40 when rec.rk <= 10 then 10 else 0 end;
    insert into weekly_winners values (wk, rec.province, rec.rk, rec.id, rec.name, rec.week_income, m, dd);
    update players set money = money + m, diamonds = diamonds + dd where id = rec.id; n := n + 1;
  end loop;
  if n = 0 then insert into weekly_winners values (wk, '-', 0, null, null, 0, 0, 0); end if;  -- penanda minggu sudah ditutup
  return n;
end $$;
revoke all on function public.close_week() from public, anon, authenticated;

alter table public.weekly_winners add column if not exists seen boolean not null default false;
create or replace function public.claim_week_prize()
returns jsonb language plpgsql security definer set search_path = public as $$
declare w record;
begin
  if auth.uid() is null then return null; end if;
  perform close_week();
  select * into w from weekly_winners where player = auth.uid() and not seen order by week desc limit 1;
  if not found then return null; end if;
  update weekly_winners set seen = true where player = auth.uid();
  return jsonb_build_object('week', w.week, 'rank', w.rank, 'income', w.income, 'money_prize', w.money_prize, 'diamonds', w.diamonds);
end $$;
revoke all on function public.claim_week_prize() from public, anon;
grant execute on function public.claim_week_prize() to authenticated;

-- ---------- 6. Saran & kendala pemain ----------
create table if not exists public.feedback (
  id bigserial primary key, player uuid not null default auth.uid(), username text, province text,
  kind text not null check (kind in ('saran','kendala')), topic text, message text not null, contact text,
  meta jsonb, status text not null default 'baru', reply text, created_at timestamptz not null default now());
alter table public.feedback enable row level security;
drop policy if exists "feedback own read" on public.feedback;
create policy "feedback own read" on public.feedback for select using (player = auth.uid());
grant select on public.feedback to authenticated;

create or replace function public.submit_feedback(p_kind text, p_topic text, p_message text, p_contact text default '', p_meta jsonb default '{}')
returns bigint language plpgsql security definer set search_path = public as $$
declare nid bigint; pl record;
begin
  if auth.uid() is null then raise exception 'Login dulu'; end if;
  if p_kind not in ('saran','kendala') then raise exception 'Jenis tidak valid'; end if;
  if length(trim(coalesce(p_message,''))) < 8 then raise exception 'Pesan terlalu pendek'; end if;
  if (select count(*) from feedback where player = auth.uid() and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Maksimal 5 laporan per jam'; end if;
  select username, province into pl from players where id = auth.uid();
  insert into feedback(player, username, province, kind, topic, message, contact, meta)
  values (auth.uid(), coalesce(pl.username, auth.jwt() -> 'user_metadata' ->> 'username'), pl.province, p_kind,
          left(p_topic, 40), left(p_message, 1000), left(coalesce(p_contact,''), 80), case when length(coalesce(p_meta,'{}')::text) > 2000 then '{}'::jsonb else coalesce(p_meta,'{}') end)
  returning id into nid;
  return nid;
end $$;
revoke all on function public.submit_feedback(text,text,text,text,jsonb) from public, anon;
grant execute on function public.submit_feedback(text,text,text,text,jsonb) to authenticated;

-- ---------- 7. Referal: kode bisa dipakai banyak teman, tapi 1 perangkat = 1 klaim ----------
create table if not exists public.player_devices (
  player uuid not null, device text not null, local_id text, first_seen timestamptz default now(), primary key (player, device));
create table if not exists public.referral_claims (
  id bigserial primary key, player uuid not null unique, referrer uuid not null, device text not null, local_id text, ip text, at timestamptz default now());
create index if not exists referral_claims_device on public.referral_claims(device);
create index if not exists referral_claims_local on public.referral_claims(local_id);
alter table public.player_devices enable row level security;
alter table public.referral_claims enable row level security;

create or replace function public.client_ip() returns text language sql stable as $$
  select nullif(split_part(coalesce(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ''), ',', 1), '')
$$;

create or replace function public.register_device(p_device text, p_local text default '')
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or length(coalesce(p_device,'')) < 16 then return; end if;
  insert into player_devices(player, device, local_id) values (auth.uid(), left(p_device,64), left(p_local,64)) on conflict do nothing;
end $$;

drop function if exists public.redeem_referral(text);
create or replace function public.redeem_referral(p_code text, p_device text default '', p_local text default '')
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; refid uuid; v_ip text := client_ip();
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Buka toko dulu'; end if;
  if r.referred_by is not null then raise exception 'Akunmu sudah pernah memakai kode referal'; end if;
  if length(coalesce(p_device,'')) < 16 then raise exception 'Perangkat tidak dikenali. Muat ulang halaman lalu coba lagi.'; end if;
  select id into refid from players where code = upper(trim(p_code)) and id <> auth.uid();
  if refid is null then raise exception 'Kode referal tidak ditemukan'; end if;
  if exists(select 1 from referral_claims where device = p_device or (coalesce(p_local,'') <> '' and local_id = p_local)) then
    raise exception 'Perangkat ini sudah pernah dipakai untuk klaim kode referal'; end if;
  if exists(select 1 from player_devices where player = refid and (device = p_device or (coalesce(p_local,'') <> '' and local_id = p_local))) then
    raise exception 'Tidak bisa memakai kode dari akun lain di perangkat yang sama'; end if;
  if v_ip is not null and (select count(*) from referral_claims c where c.ip = v_ip and c.at > now() - interval '24 hours') >= 3 then
    raise exception 'Terlalu banyak klaim referal dari jaringan ini. Coba lagi besok.'; end if;
  if (select count(*) from referral_claims where referrer = refid) >= 100 then raise exception 'Kode ini sudah mencapai batas 100 teman'; end if;
  insert into referral_claims(player, referrer, device, local_id, ip) values (auth.uid(), refid, left(p_device,64), left(p_local,64), v_ip);
  insert into player_devices(player, device, local_id) values (auth.uid(), left(p_device,64), left(p_local,64)) on conflict do nothing;
  update players set money = money + 200000 where id = refid;
  update players set referred_by = refid, money = money + 200000 where id = auth.uid() returning * into r;
  return r;
end $$;

-- create_shop tidak lagi memberi bonus referal langsung (harus lewat redeem_referral + cek perangkat)
create or replace function public.create_shop(p_name text, p_plot int, p_biz text, p_ref text default '', p_province text default 'Jawa Barat')
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; uname text;
begin
  if auth.uid() is null then raise exception 'Belum login'; end if;
  if exists(select 1 from players where id = auth.uid()) then raise exception 'Kamu sudah punya toko'; end if;
  if p_biz not in ('kelontong','makan','kakilima') then raise exception 'Usaha tidak valid'; end if;
  if not valid_province(p_province) then raise exception 'Provinsi tidak valid'; end if;
  if length(trim(coalesce(p_name,''))) not between 2 and 24 then raise exception 'Nama toko 2–24 huruf'; end if;
  if (select count(*) from players where province = p_province) >= 500 then raise exception 'Server % penuh (500 pemain)', p_province; end if;
  uname := lower(coalesce(auth.jwt() -> 'user_metadata' ->> 'username', ''));
  insert into players(id,username,name,province,plot,biz,owned,money,code)
    values (auth.uid(), nullif(uname,''), trim(p_name), p_province, p_plot, p_biz, array[p_biz], 100000,
            'KC' || upper(substr(md5(auth.uid()::text), 1, 6)))
  returning * into r;
  return r;
exception when unique_violation then raise exception 'Kavling sudah diambil pemain lain';
end $$;

revoke all on function public.register_device(text,text), public.redeem_referral(text,text,text), public.create_shop(text,int,text,text,text) from public, anon;
grant execute on function public.register_device(text,text), public.redeem_referral(text,text,text), public.create_shop(text,int,text,text,text) to authenticated;

-- ---------- 8. Akun testing (uang/diamond tak terbatas) — HANYA di server testing ----------
create table if not exists public.app_config (key text primary key, value text);
alter table public.app_config enable row level security;   -- tanpa policy: tidak bisa dibaca/diubah pemain

create or replace function public.dev_grant(p_kinds text[], p_items text[] default '{}')
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; ok_items text[];
begin
  if coalesce((select value from app_config where key = 'env'), '') <> 'test' then
    raise exception 'Fitur testing tidak tersedia di server ini'; end if;
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Buka toko dulu'; end if;
  if 'money' = any(p_kinds) then r.money := 999999999999; end if;
  if 'dia' = any(p_kinds) then r.diamonds := 99999; end if;
  if 'lvl' = any(p_kinds) then r.lvl := 100; r.xp := 0; r.total_xp := greatest(r.total_xp, 5100000); end if;
  if 'items' = any(p_kinds) then
    select array_agg(distinct x) into ok_items from unnest(coalesce(r.items,'{}') || coalesce(p_items,'{}')) x where deco_price(x) is not null or x = any(r.items);
    r.items := coalesce(ok_items, r.items);
  end if;
  update players set money = r.money, diamonds = r.diamonds, lvl = r.lvl, xp = r.xp, total_xp = r.total_xp, items = r.items, last_submit = null
  where id = auth.uid() returning * into r;
  return r;
end $$;
revoke all on function public.dev_grant(text[],text[]) from public, anon;
grant execute on function public.dev_grant(text[],text[]) to authenticated;

-- JANGAN jalankan baris di bawah ini di server PUBLIK. Jalankan hanya di project Supabase TESTING:
-- insert into public.app_config(key, value) values ('env','test') on conflict (key) do update set value = 'test';
