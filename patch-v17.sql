-- =====================================================================
-- Kampung Cuan v17: jualan offline (karyawan + restok otomatis) sampai 24 jam nyata.
-- Tutup buku boleh mengirim sampai 72 hari game sekaligus; batas kecepatan tetap
-- rata-rata 1 hari game per 4 menit nyata (jatah waktu bisa ditabung maks. 24 jam).
-- Aman dijalankan ulang.
-- =====================================================================
create or replace function public.submit_day(p_income bigint, p_cost bigint, p_sold int, p_xp int,
  p_rating numeric, p_fans int, p_viral numeric, p_tax bigint default 0, p_days int default 1)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; cap bigint; xcap int; l record; wk text := week_key_now(); mk text := month_key_now(); d date := (now() at time zone 'Asia/Jakarta')::date;
        days int := least(greatest(coalesce(p_days,1),1),72); cur timestamptz;
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Toko belum dibuat'; end if;
  -- jatah waktu: rata-rata 1 hari game per 4 menit nyata, boleh "ditabung" maksimal 24 jam (untuk jualan offline)
  cur := greatest(coalesce(r.last_submit, now() - interval '1 day'), now() - interval '24 hours');
  if cur + make_interval(secs => 240 * days) > now() then
    insert into cheat_log(player, reason, data) values (r.id, 'terlalu cepat', jsonb_build_object('gap', extract(epoch from now() - cur), 'days', days, 'income', p_income));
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
    day = day + days, last_submit = cur + make_interval(secs => 240 * days), last_seen = now(),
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
