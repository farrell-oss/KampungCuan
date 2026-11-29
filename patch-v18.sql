-- =====================================================================
-- Kampung Cuan v18: hasil jualan offline hanya mengubah UANG.
-- XP, level, rating, fans, hari, omzet mingguan/bulanan (peringkat), dan statistik provinsi tidak berubah.
-- Batas kecepatan sama dengan tutup buku (rata-rata 1 hari game per 4 menit, jatah maks. 24 jam).
-- Aman dijalankan ulang.
-- =====================================================================
create or replace function public.submit_offline(p_income bigint, p_cost bigint, p_sold int, p_days int default 1)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; cap bigint; cur timestamptz; days int := least(greatest(coalesce(p_days,1),1),72);
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Toko belum dibuat'; end if;
  if p_income < 0 or p_cost < 0 or p_sold < 0 then raise exception 'Angka tidak valid'; end if;
  cur := greatest(coalesce(r.last_submit, now() - interval '1 day'), now() - interval '24 hours');
  if cur + make_interval(secs => 240 * days) > now() then
    insert into cheat_log(player, reason, data) values (r.id, 'offline terlalu cepat', jsonb_build_object('gap', extract(epoch from now() - cur), 'days', days, 'income', p_income));
    raise exception 'Laporan offline terlalu cepat, dilewati'; end if;
  if p_sold > 600 * days then raise exception 'Jumlah terjual offline tidak wajar, ditolak'; end if;
  cap := p_sold::bigint * biz_max_base(r.biz) * 7 / 2 + 1000000::bigint * days;
  if p_income > cap then
    update players set flags = flags + 1 where id = r.id;
    insert into cheat_log(player, reason, data) values (r.id, 'omzet offline di atas batas', jsonb_build_object('income', p_income, 'cap', cap, 'sold', p_sold));
    raise exception 'Omzet offline tidak wajar, ditolak'; end if;
  if p_cost > r.money + p_income then raise exception 'Modal melebihi uang'; end if;
  update players set money = money + p_income - p_cost, last_submit = cur + make_interval(secs => 240 * days), last_seen = now()
  where id = auth.uid() returning * into r;
  return r;
end $$;
revoke all on function public.submit_offline(bigint,bigint,int,int) from public, anon;
grant execute on function public.submit_offline(bigint,bigint,int,int) to authenticated;
