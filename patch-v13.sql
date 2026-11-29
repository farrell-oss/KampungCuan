-- =====================================================================
-- Kampung Cuan v13: rating mulai 0, level maksimal 50, bonus misi harian 💎25,
-- restok otomatis 💎250, hadiah diamond peringkat mingguan & bulanan dinaikkan
-- (top 11–100 ikut dapat diamond). Aman dijalankan ulang.
-- =====================================================================
alter table public.players alter column rating set default 0;
alter table public.players add column if not exists mission_dia_last date;

-- level maksimal sementara: 50 (XP tetap tersimpan untuk level berikutnya nanti)
create or replace function public.level_from_xp(t bigint, out lvl int, out rest int)
language plpgsql immutable as $$
declare need int;
begin
  lvl := 1; rest := t;
  loop
    need := round(100 * power(lvl, 1.5));
    exit when rest < need or lvl >= 50;
    rest := rest - need; lvl := lvl + 1;
  end loop;
end $$;

-- tutup buku: rating boleh 0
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
    rating = least(5, greatest(0, p_rating)), fans = least(greatest(p_fans,0), r.fans + 40 * days), viral = least(100, greatest(0, p_viral)),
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
    money = 200000, lvl = 1, xp = 0, total_xp = 0, rating = 0, fans = 0, viral = 0, day = 1, last_submit = null, progress = null,
    week_income = 0, month_income = 0, closed = false, closed_at = null, last_seen = now()
  where id = auth.uid() returning * into r;
  if not found then raise exception 'Belum punya toko'; end if;
  return r;
exception when unique_violation then raise exception 'Kavling sudah diambil pemain lain';
end $$;
revoke all on function public.relocate_shop(text,int,text,text,int) from public, anon;
grant execute on function public.relocate_shop(text,int,text,text,int) to authenticated;

-- bonus misi harian: 💎25, sekali per hari WIB
create or replace function public.claim_mission_dia()
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; today date := (now() at time zone 'Asia/Jakarta')::date;
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Buka toko dulu'; end if;
  if r.mission_dia_last is not null and r.mission_dia_last >= today then raise exception 'Bonus misi harian sudah diambil hari ini'; end if;
  update players set mission_dia_last = today, diamonds = diamonds + 25 where id = r.id returning * into r;
  return r;
end $$;
revoke all on function public.claim_mission_dia() from public, anon;
grant execute on function public.claim_mission_dia() to authenticated;

-- peringkat mingguan per provinsi: uang tetap, diamond #1 1.000 → #11–100 250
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
    dd := case when rec.rk = 1 then 1000 when rec.rk = 2 then 700 when rec.rk = 3 then 500 when rec.rk <= 10 then 350 else 250 end;
    insert into weekly_winners(week, province, rank, player, name, income, money_prize, diamonds) values (wk, rec.province, rec.rk, rec.id, rec.name, rec.week_income, m, dd);
    update players set money = money + m, diamonds = diamonds + dd where id = rec.id; n := n + 1;
  end loop;
  if n = 0 then insert into weekly_winners(week, province, rank, player, name, income, money_prize, diamonds) values (wk, '-', 0, null, null, 0, 0, 0); end if;
  return n;
end $$;
revoke all on function public.close_week() from public, anon, authenticated;

-- peringkat bulanan nasional: top 100. Uang 3x mingguan, diamond #1 2.500 → #11–100 500, skin juara untuk top 10
create or replace function public.close_month_national()
returns int language plpgsql security definer set search_path = public as $$
declare mk text := to_char(date_trunc('month', now() at time zone 'Asia/Jakarta') - interval '1 day', 'YYYY-MM');
        rec record; n int := 0; m bigint; dd int; sk text;
begin
  perform pg_advisory_xact_lock(hashtext('kc_close_month_national'));
  if mk < coalesce((select value from app_config where key = 'month_start'), '2026-12') then return 0; end if;
  if exists(select 1 from monthly_winners where month = mk) then return 0; end if;
  for rec in select id, name, province, month_income from players
             where month_key = mk and month_income > 0 and not closed order by month_income desc, created_at limit 100 loop
    n := n + 1;
    m  := case when n = 1 then 30000000 when n = 2 then 22500000 when n = 3 then 15000000 when n <= 10 then 6000000 else 1500000 end;
    dd := case when n = 1 then 2500 when n = 2 then 1800 when n = 3 then 1300 when n <= 10 then 800 else 500 end;
    sk := case when n <= 10 then 'champ_' || (case when n = 1 then 'gold' when n <= 3 then 'silver' else 'bronze' end) || '_' || replace(mk, '-', '') end;
    insert into monthly_winners(month, rank, player, name, province, income, money_prize, diamonds, skin)
      values (mk, n, rec.id, rec.name, rec.province, rec.month_income, m, dd, sk);
    update players set money = money + m, diamonds = diamonds + dd,
      items = case when sk is null or sk = any(items) then items else items || sk end where id = rec.id;
  end loop;
  if n = 0 then insert into monthly_winners(month, rank, player, name, province, income, money_prize, diamonds, skin, seen)
    values (mk, 0, null, null, '-', 0, 0, 0, null, true); end if;
  return n;
end $$;
revoke all on function public.close_month_national() from public, anon, authenticated;

-- harga barang diamond: restok otomatis kini 💎250
create or replace function public.deco_price(p text) returns int language sql immutable as $$
  select case
    when p ~ '^skin_(0[1-9]|1[0-2])[ab]$' then 1000
    else case p
    when 'pot' then 0 when 'flower' then 0 when 'bench' then 0 when 'fence' then 0 when 'lamp' then 0
    when 'lampion' then 0 when 'lampuhias' then 0 when 'mural' then 0 when 'airmancur' then 0 when 'patungemas' then 0
    when 'cemara' then 0 when 'gentong' then 0 when 'lentera' then 0 when 'sepeda' then 0 when 'gapura' then 0
    when 'flag' then 25 when 'cat' then 50 when 'umbrella' then 60 when 'cart' then 70 when 'neon' then 80
    when 'balon' then 30 when 'papanled' then 120 when 'kolamikan' then 150
    when 'grosir_online' then 250 when 'promo_billboard' then 200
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
  update players set money = 200000, diamonds = 0, lvl = 1, xp = 0, total_xp = 0, rating = 0, fans = 0, viral = 0, day = 1,
    items = '{}', owned = array[biz], progress = null, week_income = 0, last_submit = null, shop = null, referred_by = null,
    flags = 0, closed = false, closed_at = null, last_seen = now(),
    login_count = 0, login_last = null, month_income = 0, month_key = null, follow_claimed = false, mission_dia_last = null
  where id = auth.uid() returning * into r;
  if not found then raise exception 'Belum punya toko'; end if;
  return r;
end $$;
revoke all on function public.dev_reset(boolean) from public, anon;
grant execute on function public.dev_reset(boolean) to authenticated;
