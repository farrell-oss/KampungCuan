-- Kampung Cuan v6: katalog diamond baru (grosir online, menu diamond, interior premium)
create or replace function public.deco_price(p text) returns int language sql immutable as $$
  select case p
    when 'pot' then 0 when 'flower' then 0 when 'bench' then 0 when 'fence' then 0 when 'lamp' then 0   -- dibeli pakai uang di game
    when 'flag' then 25 when 'cat' then 50 when 'umbrella' then 60 when 'cart' then 70 when 'neon' then 80
    when 'grosir_online' then 150
    when 'menu_toraja' then 100 when 'menu_hampers' then 150 when 'menu_tumpeng' then 120 when 'menu_iga' then 160
    when 'menu_seblakj' then 100 when 'menu_thaitea' then 120
    when 'int_karpet' then 40 when 'int_marmer' then 60 when 'int_panel' then 50 when 'int_batik' then 80
    when 'int_ac' then 60 when 'int_lampu' then 30
  end
$$;
-- Menu diamond juga butuh level minimal
create or replace function public.buy_item(p_item text)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; price int := deco_price(p_item); minlv int;
begin
  if price is null then raise exception 'Barang tidak dikenal'; end if;
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Buka toko dulu'; end if;
  if p_item = any(r.items) then raise exception 'Sudah dimiliki'; end if;
  minlv := case when p_item in ('menu_toraja','menu_tumpeng','menu_seblakj') then 10 when p_item in ('menu_hampers','menu_iga','menu_thaitea') then 15 else 1 end;
  if r.lvl < minlv then raise exception 'Butuh level %', minlv; end if;
  if r.diamonds < price then raise exception 'Diamond kurang'; end if;
  update players set diamonds = diamonds - price, items = items || p_item where id = auth.uid() returning * into r;
  return r;
end $$;
