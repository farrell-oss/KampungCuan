-- v3 build 3: hadiah diamond peringkat dikurangi. Mingguan provinsi #1 500, bulanan Indonesia #1 1500.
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
    dd := case when rec.rk = 1 then 500 when rec.rk = 2 then 350 when rec.rk = 3 then 250 when rec.rk <= 10 then 175 else 125 end;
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

create or replace function public.close_month_national()
returns int language plpgsql security definer set search_path = public as $$
declare mk text := to_char(date_trunc('month', now() at time zone 'Asia/Jakarta') - interval '1 day', 'YYYY-MM');
        rec record; n int := 0; m bigint; dd int; sk text;
begin
  perform pg_advisory_xact_lock(hashtext('kc_close_month_national'));
  if mk < coalesce((select value from app_config where key = 'month_start'), '2026-11') then return 0; end if;
  if exists(select 1 from monthly_winners where month = mk) then return 0; end if;
  for rec in select id, name, province, month_income from players
             where month_key = mk and month_income > 0 and not closed order by month_income desc, created_at limit 100 loop
    n := n + 1;
    m  := case when n = 1 then 30000000 when n = 2 then 22500000 when n = 3 then 15000000 when n <= 10 then 6000000 else 1500000 end;
    dd := case when n = 1 then 1500 when n = 2 then 1100 when n = 3 then 800 when n <= 10 then 500 else 300 end;
    sk := 'champ_' || (case when n = 1 then 'gold' when n <= 3 then 'silver' when n <= 10 then 'bronze' else 'star' end) || '_' || replace(mk, '-', '');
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

-- ===================== v3 (testing v2.1) =====================
-- v3: satu warung per petak jalan, 25 pemain per desa (sisa kavling diisi NPC di klien)
-- Kavling sah = tengah sisi depan (selatan & timur) tiap blok, area 4..44, bukan alun-alun. Sama persis dengan PLOTS di game.js.
create or replace function public.valid_plot(p int) returns boolean language sql immutable as $$
  select p between 0 and 2400
     and (p % 49) between 4 and 44 and (p / 49) between 4 and 44
     and not ((p % 49) between 16 and 32 and (p / 49) between 16 and 32)
     and ((((p % 49) % 6) = 0 and ((p / 49) % 6) = 2) or (((p % 49) % 6) = 2 and ((p / 49) % 6) = 0))
$$;
