-- =====================================================================
-- Kampung Cuan v12: login harian (reset 00.00 WIB), peringkat bulanan semua provinsi
-- + skin juara, quest follow, Paket Pemula +Rp2 jt, menu diamond s.d. Lv50,
-- dekorasi & perabot baru. Aman dijalankan ulang. Data pemain tidak terhapus.
-- =====================================================================

-- ---------- 1. Kolom baru ----------
alter table public.players add column if not exists login_count int not null default 0;
alter table public.players add column if not exists login_last date;
alter table public.players add column if not exists month_income bigint not null default 0;
alter table public.players add column if not exists month_key text;
alter table public.players add column if not exists follow_claimed boolean not null default false;
create index if not exists players_month_income on public.players(month_key, month_income desc);

create or replace function public.month_key_now() returns text language sql stable as $$
  select to_char(now() at time zone 'Asia/Jakarta', 'YYYY-MM')
$$;

-- harga menu tertinggi kini Rp 200.000 (menu Lv50)
create or replace function public.biz_max_base(b text) returns int language sql immutable as $$
  select case when b in ('kelontong','makan','kakilima') then 200000 end
$$;

-- ---------- 2. Tutup buku: juga menghitung omzet bulanan (WIB) ----------
create or replace function public.submit_day(p_income bigint, p_cost bigint, p_sold int, p_xp int,
  p_rating numeric, p_fans int, p_viral numeric, p_tax bigint default 0, p_days int default 1)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; cap bigint; xcap int; l record; wk text := week_key_now(); mk text := month_key_now(); d date := (now() at time zone 'Asia/Jakarta')::date;
        days int := least(greatest(coalesce(p_days,1),1),3); gap interval;
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Toko belum dibuat'; end if;
  gap := now() - coalesce(r.last_submit, now() - interval '1 day');
  if gap < make_interval(secs => 240 * days) then
    insert into cheat_log(player, reason, data) values (r.id, 'terlalu cepat', jsonb_build_object('gap', extract(epoch from gap), 'days', days, 'income', p_income));
    raise exception 'Terlalu cepat. Satu hari game minimal 4 menit.'; end if;
  if p_income < 0 or p_cost < 0 or p_sold < 0 or p_tax < 0 or p_xp < 0 then raise exception 'Angka tidak valid'; end if;
  if p_sold > 1500 * days then raise exception 'Jumlah terjual tidak wajar, ditolak'; end if;
  cap := p_sold::bigint * biz_max_base(r.biz) * 7 / 2 + 6000000::bigint * days;
  if p_income > cap then
    update players set flags = flags + 1 where id = r.id;
    insert into cheat_log(player, reason, data) values (r.id, 'omzet di atas batas', jsonb_build_object('income', p_income, 'cap', cap, 'sold', p_sold));
    raise exception 'Omzet tidak wajar, ditolak'; end if;
  if p_cost > r.money + p_income then raise exception 'Modal melebihi uang'; end if;
  if p_tax > p_cost then raise exception 'Iuran tidak valid'; end if;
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
    week_income = case when week_key = wk then week_income + p_income else p_income end, week_key = wk,
    month_income = case when month_key = mk then month_income + p_income else p_income end, month_key = mk
  where id = auth.uid() returning * into r;
  insert into server_daily(province, day, sold, income) values (r.province, d, p_sold, p_income)
    on conflict (province, day) do update set sold = server_daily.sold + p_sold, income = server_daily.income + p_income;
  perform add_project_fund(r.province, p_tax, null, null);
  return r;
end $$;
revoke all on function public.submit_day(bigint,bigint,int,int,numeric,int,numeric,bigint,int) from public, anon;
grant execute on function public.submit_day(bigint,bigint,int,int,numeric,int,numeric,bigint,int) to authenticated;

-- ---------- 3. Login harian: 1x per hari WIB, dihitung sejak akun dibuat, tidak hangus ----------
-- H1 Rp50rb · H2 Rp75rb · H3 kosmetik · H4 Rp100rb · H5 kosmetik · H6 Rp150rb · H7 💎25 (lalu berulang)
create or replace function public.claim_login()
returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.players; today date := (now() at time zone 'Asia/Jakarta')::date; c int; dd int; m bigint; dia int;
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Buka toko dulu'; end if;
  if r.login_last is not null and r.login_last >= today then
    raise exception 'Hadiah login hari ini sudah diklaim. Kembali besok setelah 00.00 WIB.'; end if;
  c := coalesce(r.login_count, 0) + 1; dd := ((c - 1) % 7) + 1;
  m := case dd when 1 then 50000 when 2 then 75000 when 4 then 100000 when 6 then 150000 else 0 end;
  dia := case when dd = 7 then 25 else 0 end;
  update players set login_count = c, login_last = today, money = money + m, diamonds = diamonds + dia, last_seen = now()
  where id = auth.uid() returning * into r;
  return jsonb_build_object('count', c, 'day', dd, 'week', (c - 1) / 7 + 1, 'money', m, 'diamonds', dia, 'row', to_jsonb(r));
end $$;
revoke all on function public.claim_login() from public, anon;
grant execute on function public.claim_login() to authenticated;

-- ---------- 4. Peringkat bulanan semua provinsi: top 10 dapat uang (3x mingguan), diamond (2x), skin juara ----------
create table if not exists public.monthly_winners (
  month text not null, rank int not null, player uuid, name text, province text, income bigint,
  money_prize bigint, diamonds int, skin text, seen boolean not null default false,
  primary key (month, rank));
alter table public.monthly_winners enable row level security;
drop policy if exists "mw readable" on public.monthly_winners;
create policy "mw readable" on public.monthly_winners for select using (true);
grant select on public.monthly_winners to anon, authenticated;

create or replace function public.close_month_national()
returns int language plpgsql security definer set search_path = public as $$
declare mk text := to_char(date_trunc('month', now() at time zone 'Asia/Jakarta') - interval '1 day', 'YYYY-MM');
        rec record; n int := 0; m bigint; dd int; sk text;
begin
  perform pg_advisory_xact_lock(hashtext('kc_close_month_national'));
  -- peringkat bulanan nasional mulai dihitung Desember 2026 (bisa diubah lewat app_config 'month_start')
  if mk < coalesce((select value from app_config where key = 'month_start'), '2026-12') then return 0; end if;
  if exists(select 1 from monthly_winners where month = mk) then return 0; end if;
  for rec in select id, name, province, month_income from players
             where month_key = mk and month_income > 0 and not closed order by month_income desc, created_at limit 10 loop
    n := n + 1;
    m  := case when n = 1 then 30000000 when n = 2 then 22500000 when n = 3 then 15000000 else 6000000 end;
    dd := case when n = 1 then 500 when n = 2 then 300 when n = 3 then 200 else 100 end;
    sk := 'champ_' || (case when n = 1 then 'gold' when n <= 3 then 'silver' else 'bronze' end) || '_' || replace(mk, '-', '');
    insert into monthly_winners(month, rank, player, name, province, income, money_prize, diamonds, skin)
      values (mk, n, rec.id, rec.name, rec.province, rec.month_income, m, dd, sk);
    update players set money = money + m, diamonds = diamonds + dd,
      items = case when sk = any(items) then items else items || sk end where id = rec.id;
  end loop;
  if n = 0 then insert into monthly_winners(month, rank, player, name, province, income, money_prize, diamonds, skin, seen)
    values (mk, 0, null, null, '-', 0, 0, 0, null, true); end if;   -- penanda bulan sudah ditutup
  return n;
end $$;
revoke all on function public.close_month_national() from public, anon, authenticated;

create or replace function public.claim_month_prize()
returns jsonb language plpgsql security definer set search_path = public as $$
declare w record;
begin
  if auth.uid() is null then return null; end if;
  perform close_month_national();
  select * into w from monthly_winners where player = auth.uid() and not seen order by month desc limit 1;
  if not found then return null; end if;
  update monthly_winners set seen = true where player = auth.uid();
  return jsonb_build_object('month', w.month, 'rank', w.rank, 'income', w.income, 'money_prize', w.money_prize, 'diamonds', w.diamonds, 'skin', w.skin);
end $$;
revoke all on function public.claim_month_prize() from public, anon;
grant execute on function public.claim_month_prize() to authenticated;

-- ---------- 5. Quest spesial follow: 💎100 + Rp500rb, sekali per akun & per perangkat ----------
create table if not exists public.follow_claims (
  device text primary key, player uuid not null unique, local_id text, ip text, at timestamptz default now());
create index if not exists follow_claims_local on public.follow_claims(local_id);
alter table public.follow_claims enable row level security;

create or replace function public.claim_follow(p_device text, p_local text default '')
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players;
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Buka toko dulu'; end if;
  if r.follow_claimed or exists(select 1 from follow_claims where player = r.id) then raise exception 'Quest follow sudah pernah diklaim'; end if;
  if length(coalesce(p_device,'')) < 16 then raise exception 'Perangkat tidak dikenali. Muat ulang halaman lalu coba lagi.'; end if;
  if exists(select 1 from follow_claims where device = left(p_device,64) or (coalesce(p_local,'') <> '' and local_id = left(p_local,64))) then
    raise exception 'Perangkat ini sudah pernah dipakai untuk klaim quest follow'; end if;
  insert into follow_claims(device, player, local_id, ip) values (left(p_device,64), r.id, left(p_local,64), client_ip());
  update players set follow_claimed = true, money = money + 500000, diamonds = diamonds + 100 where id = r.id returning * into r;
  return r;
end $$;
revoke all on function public.claim_follow(text,text) from public, anon;
grant execute on function public.claim_follow(text,text) to authenticated;

-- ---------- 6. Top up: Paket Pemula Rp10.000 = 💎250 + Rp2.000.000 (top up pertama) ----------
create or replace function public.credit_topup(p_id text, p_code text, p_amount int, p_donator text, p_raw jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare pid uuid; dia int; first boolean; bonus bigint := 0;
begin
  if exists(select 1 from topups where id = p_id) then return 0; end if;
  select id into pid from players where code = upper(p_code);
  first := pid is not null and not exists(select 1 from topups where player = pid);
  dia := (p_amount / 1000) * 10;
  if p_amount >= 50000 then dia := dia + dia / 10; end if;
  if first then
    dia := dia * 2;
    if p_amount >= 10000 then dia := greatest(dia, 250); bonus := 2000000; end if;   -- Paket Pemula
  end if;
  insert into topups(id, player, code, amount, diamonds, donator, raw) values (p_id, pid, upper(p_code), p_amount, dia, p_donator, p_raw);
  if pid is null then return -1; end if;
  update players set diamonds = diamonds + dia, money = money + bonus where id = pid;
  return dia;
end $$;
revoke all on function public.credit_topup(text,text,int,text,jsonb) from public, anon, authenticated;
grant execute on function public.credit_topup(text,text,int,text,jsonb) to service_role;

-- ---------- 7. Daftar harga barang diamond (menu s.d. Lv50, dekorasi & perabot baru) ----------
create or replace function public.deco_price(p text) returns int language sql immutable as $$
  select case
    when p ~ '^skin_(0[1-9]|1[0-2])[ab]$' then 1000
    else case p
    when 'pot' then 0 when 'flower' then 0 when 'bench' then 0 when 'fence' then 0 when 'lamp' then 0
    when 'lampion' then 0 when 'lampuhias' then 0 when 'mural' then 0 when 'airmancur' then 0 when 'patungemas' then 0
    when 'cemara' then 0 when 'gentong' then 0 when 'lentera' then 0 when 'sepeda' then 0 when 'gapura' then 0
    when 'flag' then 25 when 'cat' then 50 when 'umbrella' then 60 when 'cart' then 70 when 'neon' then 80
    when 'balon' then 30 when 'papanled' then 120 when 'kolamikan' then 150
    when 'grosir_online' then 150 when 'promo_billboard' then 200
    when 'menu_toraja' then 150 when 'menu_tumpeng' then 150 when 'menu_seblakj' then 150
    when 'menu_hampers' then 400 when 'menu_iga' then 400 when 'menu_thaitea' then 400
    when 'menu_madu' then 800 when 'menu_kebuli' then 800 when 'menu_redvelvet' then 800
    when 'menu_wagyu' then 1200 when 'menu_rendangw' then 1200 when 'menu_martwagyu' then 1200
    when 'menu_walet' then 1600 when 'menu_betutu' then 1600 when 'menu_eskrimemas' then 1600
    when 'int_karpet' then 40 when 'int_marmer' then 60 when 'int_panel' then 50 when 'int_batik' then 80
    when 'int_ac' then 60 when 'int_lampu' then 30 when 'int_akuarium' then 50
    when 'int_emas' then 150 when 'int_marmerd' then 70 when 'int_cermin' then 40 when 'int_ledstrip' then 35
    when 'int_neonopen' then 45 when 'int_arcade' then 80 when 'int_jukebox' then 90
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
  if p_item like 'skin\_%' and substr(p_item, 6, 2) <> to_char(now() at time zone 'Asia/Jakarta', 'MM') then
    raise exception 'Skin ini sudah tidak dijual'; end if;
  minlv := case when p_item in ('menu_toraja','menu_tumpeng','menu_seblakj') then 10
                when p_item in ('menu_hampers','menu_iga','menu_thaitea') then 20
                when p_item in ('menu_madu','menu_kebuli','menu_redvelvet') then 30
                when p_item in ('menu_wagyu','menu_rendangw','menu_martwagyu') then 40
                when p_item in ('menu_walet','menu_betutu','menu_eskrimemas') then 50 else 1 end;
  if r.lvl < minlv then raise exception 'Butuh level %', minlv; end if;
  if r.diamonds < price then raise exception 'Diamond kurang'; end if;
  update players set diamonds = diamonds - price, items = items || p_item where id = auth.uid() returning * into r;
  return r;
end $$;

-- ---------- 8. Reset akun testing ikut mengosongkan data v12 ----------
create or replace function public.dev_reset(p_full boolean default false)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players;
begin
  if coalesce((select value from app_config where key = 'env'), '') <> 'test' then
    raise exception 'Fitur testing tidak tersedia di server ini'; end if;
  delete from referral_claims where player = auth.uid();
  delete from player_devices where player = auth.uid();
  delete from follow_claims where player = auth.uid();
  update weekly_winners set seen = true where player = auth.uid();
  update monthly_winners set seen = true where player = auth.uid();
  if p_full then delete from players where id = auth.uid(); return null; end if;
  update players set money = 200000, diamonds = 0, lvl = 1, xp = 0, total_xp = 0, rating = 3, fans = 0, viral = 0, day = 1,
    items = '{}', owned = array[biz], progress = null, week_income = 0, last_submit = null, shop = null, referred_by = null,
    flags = 0, closed = false, closed_at = null, last_seen = now(),
    login_count = 0, login_last = null, month_income = 0, month_key = null, follow_claimed = false
  where id = auth.uid() returning * into r;
  if not found then raise exception 'Belum punya toko'; end if;
  return r;
end $$;
revoke all on function public.dev_reset(boolean) from public, anon;
grant execute on function public.dev_reset(boolean) to authenticated;
