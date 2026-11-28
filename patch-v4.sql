-- Kampung Cuan v4: server provinsi, peta besar, hias toko, diamond + top up Saweria
-- Jalankan sekali di Supabase SQL Editor (aman dijalankan ulang).

alter table public.players add column if not exists look jsonb;
alter table public.players add column if not exists diamonds int not null default 0;
alter table public.players add column if not exists items text[] not null default '{}';
alter table public.players add column if not exists shop jsonb;
alter table public.players add column if not exists code text;
update public.players set code = 'KC' || upper(substr(md5(id::text), 1, 6)) where code is null;
create unique index if not exists players_code_key on public.players(code);

-- Kavling unik per provinsi (tiap provinsi = satu server), peta 49x49
alter table public.players drop constraint if exists players_plot_key;
alter table public.players drop constraint if exists players_plot_check;
alter table public.players add constraint players_plot_check check (plot >= 0 and plot < 2401);
create unique index if not exists players_prov_plot_key on public.players(province, plot);

create or replace function public.valid_province(p text) returns boolean language sql immutable as $$
  select p = any(array['Aceh','Sumatera Utara','Sumatera Barat','Riau','Kepulauan Riau','Jambi','Sumatera Selatan',
    'Kepulauan Bangka Belitung','Bengkulu','Lampung','DKI Jakarta','Jawa Barat','Banten','Jawa Tengah','DI Yogyakarta',
    'Jawa Timur','Bali','Nusa Tenggara Barat','Nusa Tenggara Timur','Kalimantan Barat','Kalimantan Tengah',
    'Kalimantan Selatan','Kalimantan Timur','Kalimantan Utara','Sulawesi Utara','Gorontalo','Sulawesi Tengah',
    'Sulawesi Barat','Sulawesi Selatan','Sulawesi Tenggara','Maluku','Maluku Utara','Papua Barat','Papua'])
$$;

drop function if exists public.create_shop(text,int,text,text);
create or replace function public.create_shop(p_name text, p_plot int, p_biz text, p_ref text default '', p_province text default 'Jawa Barat')
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; uname text; refid uuid;
begin
  if auth.uid() is null then raise exception 'Belum login'; end if;
  if exists(select 1 from players where id = auth.uid()) then raise exception 'Kamu sudah punya toko'; end if;
  if p_biz not in ('kelontong','makan','kakilima') then raise exception 'Usaha tidak valid'; end if;
  if not valid_province(p_province) then raise exception 'Provinsi tidak valid'; end if;
  if (select count(*) from players where province = p_province) >= 500 then raise exception 'Server % penuh (500 pemain)', p_province; end if;
  uname := lower(coalesce(auth.jwt() -> 'user_metadata' ->> 'username', ''));
  select id into refid from players where username = lower(nullif(trim(p_ref),'')) and id <> auth.uid();
  insert into players(id,username,referred_by,name,province,plot,biz,owned,money,code)
    values (auth.uid(), nullif(uname,''), refid, trim(p_name), p_province, p_plot, p_biz, array[p_biz],
            case when refid is null then 200000 else 250000 end, 'KC' || upper(substr(md5(auth.uid()::text), 1, 6)))
  returning * into r;
  if refid is not null then update players set money = money + 50000 where id = refid; end if;
  return r;
exception when unique_violation then raise exception 'Kavling sudah diambil pemain lain';
end $$;

-- Katalog dekorasi (harga diamond). Diamond hanya untuk kosmetik.
create or replace function public.deco_price(p text) returns int language sql immutable as $$
  select case p when 'pot' then 0 when 'flower' then 20 when 'bench' then 30 when 'flag' then 25 when 'lamp' then 40
    when 'cat' then 50 when 'umbrella' then 60 when 'neon' then 80 when 'cart' then 70 end
$$;

create or replace function public.buy_item(p_item text)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; price int := deco_price(p_item);
begin
  if price is null then raise exception 'Barang tidak dikenal'; end if;
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Buka toko dulu'; end if;
  if p_item = any(r.items) then raise exception 'Sudah dimiliki'; end if;
  if r.diamonds < price then raise exception 'Diamond kurang'; end if;
  update players set diamonds = diamonds - price, items = items || p_item where id = auth.uid() returning * into r;
  return r;
end $$;

create or replace function public.set_shop(p_shop jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare r public.players; d text;
begin
  if length(p_shop::text) > 800 then raise exception 'Data terlalu besar'; end if;
  select * into r from players where id = auth.uid();
  if not found then raise exception 'Buka toko dulu'; end if;
  for d in select jsonb_array_elements_text(coalesce(p_shop->'decos','[]'::jsonb)) loop
    if deco_price(d) is null then raise exception 'Dekorasi tidak dikenal'; end if;
    if deco_price(d) > 0 and not (d = any(r.items)) then raise exception 'Dekorasi % belum dibeli', d; end if;
  end loop;
  update players set shop = p_shop where id = auth.uid();
end $$;

create or replace function public.set_look(p_look jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if length(p_look::text) > 600 then raise exception 'Data karakter terlalu besar'; end if;
  update players set look = p_look where id = auth.uid();
end $$;

-- Riwayat top up Saweria. Pemain hanya bisa melihat miliknya sendiri.
create table if not exists public.topups (
  id text primary key,            -- id transaksi Saweria (mencegah dobel)
  player uuid references public.players(id) on delete set null,
  code text, amount int not null, diamonds int not null,
  donator text, raw jsonb, created_at timestamptz not null default now()
);
alter table public.topups enable row level security;
drop policy if exists "topup milik sendiri" on public.topups;
create policy "topup milik sendiri" on public.topups for select using (player = auth.uid());

-- Dipanggil HANYA oleh edge function saweria-webhook (service role)
create or replace function public.credit_topup(p_id text, p_code text, p_amount int, p_donator text, p_raw jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare pid uuid; dia int;
begin
  if exists(select 1 from topups where id = p_id) then return 0; end if;
  select id into pid from players where code = upper(p_code);
  dia := (p_amount / 1000) * 10;
  if p_amount >= 50000 then dia := dia + dia / 10; end if;
  insert into topups(id, player, code, amount, diamonds, donator, raw) values (p_id, pid, upper(p_code), p_amount, dia, p_donator, p_raw);
  if pid is null then return -1; end if;
  update players set diamonds = diamonds + dia where id = pid;
  return dia;
end $$;

revoke all on function public.credit_topup(text,text,int,text,jsonb) from public, anon, authenticated;
grant execute on function public.credit_topup(text,text,int,text,jsonb) to service_role;
revoke all on function public.create_shop(text,int,text,text,text), public.buy_item(text), public.set_shop(jsonb), public.set_look(jsonb) from anon;
grant execute on function public.create_shop(text,int,text,text,text), public.buy_item(text), public.set_shop(jsonb), public.set_look(jsonb) to authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.players, public.likes, public.choices, public.like_counts, public.choice_stats, public.season_stats to anon, authenticated;
grant select on public.topups to authenticated;
