-- =====================================================================
-- Kampung Cuan v15: pindah provinsi dibuka lagi, tapi akun di-reset total.
-- Yang tetap: skin warung (event & juara), kosmetik karakter, dan diamond dari top up
-- (maksimal sebanyak total diamond hasil top up). Aman dijalankan ulang.
-- =====================================================================
create or replace function public.relocate_shop(p_name text, p_plot int, p_biz text, p_province text, p_village int default null)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; v int; maxv int; topdia int;
begin
  if not valid_province(p_province) then raise exception 'Provinsi tidak valid'; end if;
  if p_biz not in ('kelontong','makan','kakilima') then raise exception 'Usaha tidak valid'; end if;
  if not valid_plot(p_plot) then raise exception 'Kavling tidak valid'; end if;
  select coalesce(max(village), 0) into maxv from players where province = p_province and id <> auth.uid();
  v := coalesce(p_village, pick_village(p_province));
  if v < 1 or v > maxv + 1 then raise exception 'Desa tidak valid'; end if;
  if (select count(*) from players where province = p_province and village = v and not closed and id <> auth.uid()) >= village_capacity() then
    raise exception 'Desa % penuh, pilih desa lain', v; end if;
  select coalesce(sum(diamonds), 0) into topdia from topups where player = auth.uid();
  update players set province = p_province, village = v, plot = p_plot, name = trim(p_name), biz = p_biz, owned = array[p_biz],
    money = 200000, lvl = 1, xp = 0, total_xp = 0, rating = 0, fans = 0, viral = 0, day = 1, last_submit = null,
    progress = case when progress ? 'cosmetics' then jsonb_build_object('cosmetics', progress -> 'cosmetics') end,
    items = array(select i from unnest(items) i where i ~ '^(skin|champ)_'),
    diamonds = least(diamonds, topdia),
    shop = case when coalesce(shop ->> 'skin', '') ~ '^(skin|champ)_' then jsonb_build_object('skin', shop ->> 'skin') end,
    week_income = 0, month_income = 0, login_count = 0, flags = 0,
    closed = false, closed_at = null, last_seen = now()
  where id = auth.uid() returning * into r;
  if not found then raise exception 'Belum punya toko'; end if;
  return r;
exception when unique_violation then raise exception 'Kavling sudah diambil pemain lain';
end $$;
revoke all on function public.relocate_shop(text,int,text,text,int) from public, anon;
grant execute on function public.relocate_shop(text,int,text,text,int) to authenticated;
