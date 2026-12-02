-- Kampung Cuan: skema Supabase
-- Jalankan seluruh file ini sekali di Supabase: SQL Editor -> New query -> Run.
-- Pemain TIDAK bisa menulis tabel langsung. Semua perubahan lewat fungsi di bawah,
-- yang memvalidasi angka di server supaya uang dan level tidak bisa dicurangi.

create table if not exists public.players (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  referred_by uuid,
  name text not null check (char_length(name) between 3 and 24),
  province text not null default 'Jawa Barat',
  plot int not null unique check (plot >= 0 and plot < 324),
  biz text not null,
  owned text[] not null, -- berisi satu usaha saja
  lvl int not null default 1,
  xp int not null default 0,
  total_xp bigint not null default 0,
  money bigint not null default 200000,
  rating numeric(3,2) not null default 3,
  fans int not null default 0,
  viral numeric(5,2) not null default 0,
  day int not null default 1,
  last_submit timestamptz,
  created_at timestamptz not null default now()
);

alter table public.players add column if not exists username text unique;
alter table public.players add column if not exists referred_by uuid;

create table if not exists public.likes (
  liker uuid not null references public.players(id) on delete cascade,
  target uuid not null references public.players(id) on delete cascade,
  day date not null,
  primary key (liker, target, day)
);

create table if not exists public.choices (
  uid uuid not null references public.players(id) on delete cascade,
  day date not null,
  key text not null,
  choice int not null,
  primary key (uid, day, key)
);

alter table public.players enable row level security;
alter table public.likes enable row level security;
alter table public.choices enable row level security;

drop policy if exists "players readable" on public.players;
create policy "players readable" on public.players for select using (true);
drop policy if exists "likes readable" on public.likes;
create policy "likes readable" on public.likes for select using (true);
drop policy if exists "choices readable" on public.choices;
create policy "choices readable" on public.choices for select using (true);
-- Sengaja tidak ada policy insert/update/delete: tulis hanya lewat fungsi.

create or replace view public.like_counts with (security_invoker = true) as
  select target, count(*)::int as likes from public.likes group by target;

-- Statistik pilihan pembeli spesial per hari (bahan konten harian)
create or replace view public.choice_stats with (security_invoker = true) as
  select day, key, choice, count(*)::int as n,
         round(100.0 * count(*) / sum(count(*)) over (partition by day, key), 1) as pct
  from public.choices group by day, key, choice;

create or replace view public.season_stats with (security_invoker = true) as
  select count(*)::int as players,
         count(*) filter (where lvl >= 10)::int as players_lv10,
         coalesce(sum(money),0)::bigint as total_money
  from public.players;

-- Level dari total XP: XP(L) = 100 * L^1.5
create or replace function public.level_from_xp(t bigint, out lvl int, out rest int)
language plpgsql immutable as $$
declare need int;
begin
  lvl := 1; rest := t;
  loop
    need := round(100 * power(lvl, 1.5));
    exit when rest < need or lvl > 100000;
    rest := rest - need; lvl := lvl + 1;
  end loop;
end $$;

create or replace function public.biz_max_base(b text) returns int language sql immutable as $$
  select case b when 'kelontong' then 23000 when 'makan' then 22000 when 'kakilima' then 35000 end
$$;

drop function if exists public.create_shop(text,int,text);
create or replace function public.create_shop(p_name text, p_plot int, p_biz text, p_ref text default '')
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; uname text; refid uuid;
begin
  if auth.uid() is null then raise exception 'Belum login'; end if;
  if exists(select 1 from players where id = auth.uid()) then raise exception 'Kamu sudah punya toko'; end if;
  if p_biz not in ('kelontong','makan','kakilima') then raise exception 'Usaha tidak valid'; end if;
  if (select count(*) from players) >= 500 then raise exception 'Server penuh (500 pemain). Tunggu server berikutnya!'; end if;
  uname := lower(coalesce(auth.jwt() -> 'user_metadata' ->> 'username', ''));
  select id into refid from players where username = lower(nullif(trim(p_ref),'')) and id <> auth.uid();
  insert into players(id,username,referred_by,name,plot,biz,owned,money)
    values (auth.uid(), nullif(uname,''), refid, trim(p_name), p_plot, p_biz, array[p_biz], case when refid is null then 200000 else 250000 end)
  returning * into r;
  if refid is not null then update players set money = money + 50000 where id = refid; end if;
  return r;
exception when unique_violation then raise exception 'Kavling sudah diambil pemain lain';
end $$;

drop function if exists public.submit_day(bigint,bigint,int,int,numeric,int,numeric,text,text[]);
-- Satu toko = satu usaha (dipilih saat create_shop, tidak bisa diganti atau ditambah).
create or replace function public.submit_day(p_income bigint, p_cost bigint, p_sold int, p_xp int,
  p_rating numeric, p_fans int, p_viral numeric)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; cap bigint; xcap int; l record;
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Toko belum dibuat'; end if;
  -- 1 hari game = 5 menit; tutup lebih awal diizinkan, tapi minimal 90 detik per hari
  if r.last_submit is not null and now() - r.last_submit < interval '90 seconds' then
    raise exception 'Terlalu cepat. Satu hari game minimal 90 detik.'; end if;
  cap := (200 + r.fans * 3)::bigint * biz_max_base(r.biz) * 2;
  if p_income < 0 or p_cost < 0 or p_sold < 0 then raise exception 'Angka tidak valid'; end if;
  if p_income > cap then raise exception 'Omzet tidak wajar, ditolak'; end if;
  if p_cost > r.money + p_income then raise exception 'Modal melebihi uang'; end if;
  xcap := 1500 + p_sold * 6 + (p_income / 1000)::int;
  r.total_xp := r.total_xp + least(greatest(p_xp,0), xcap);
  select * into l from level_from_xp(r.total_xp);
  update players set
    money = money + p_income - p_cost,
    total_xp = r.total_xp, lvl = l.lvl, xp = l.rest,
    rating = least(5, greatest(1, p_rating)),
    fans = least(greatest(p_fans,0), r.fans + 40),
    viral = least(100, greatest(0, p_viral)),
    day = day + 1, last_submit = now()
  where id = auth.uid() returning * into r;
  return r;
end $$;

drop function if exists public.open_business(text);

create or replace function public.like_shop(p_target uuid)
returns void language plpgsql security definer set search_path = public as $$
declare me public.players; today date := (now() at time zone 'Asia/Jakarta')::date;
begin
  select * into me from players where id = auth.uid();
  if not found then raise exception 'Buka toko dulu'; end if;
  if me.lvl < 3 then raise exception 'Kasih suka terbuka di Lv 3'; end if;
  if p_target = auth.uid() then raise exception 'Tidak bisa menyukai toko sendiri'; end if;
  if (select count(*) from likes where liker = auth.uid() and day = today) >= 3 then raise exception 'Maksimal 3 suka per hari'; end if;
  insert into likes(liker,target,day) values (auth.uid(), p_target, today) on conflict do nothing;
  update players set total_xp = total_xp + 5 where id = auth.uid();
end $$;

create or replace function public.log_choice(p_day date, p_key text, p_choice int)
returns void language sql security definer set search_path = public as $$
  insert into choices(uid,day,key,choice) select auth.uid(), p_day, p_key, p_choice
  where exists(select 1 from players where id = auth.uid()) on conflict do nothing;
$$;

revoke all on function public.create_shop(text,int,text,text), public.submit_day(bigint,bigint,int,int,numeric,int,numeric), public.like_shop, public.log_choice from anon;
grant execute on function public.create_shop(text,int,text,text), public.submit_day(bigint,bigint,int,int,numeric,int,numeric), public.like_shop, public.log_choice to authenticated;

-- Izin baca untuk pengunjung & pemain (project Supabase baru tidak memberi izin ini otomatis)
grant usage on schema public to anon, authenticated;
grant select on public.players, public.likes, public.choices, public.like_counts, public.choice_stats, public.season_stats to anon, authenticated;

-- Karakter custom pemain
alter table public.players add column if not exists look jsonb;
create or replace function public.set_look(p_look jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if length(p_look::text) > 600 then raise exception 'Data karakter terlalu besar'; end if;
  update players set look = p_look where id = auth.uid();
end $$;
revoke all on function public.set_look(jsonb) from anon;
grant execute on function public.set_look(jsonb) to authenticated;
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
do $$ begin  -- sejak v10 kavling unik per desa (lihat bagian v10); indeks lama hanya untuk database versi lama
  if not exists (select 1 from information_schema.columns where table_schema='public' and table_name='players' and column_name='village') then
    create unique index if not exists players_prov_plot_key on public.players(province, plot);
  end if; end $$;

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
-- Kampung Cuan v5: progres misi/laporan, pindah server, penghargaan akhir bulan
alter table public.players add column if not exists progress jsonb;

create or replace function public.save_progress(p jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if length(p::text) > 20000 then raise exception 'Data progres terlalu besar'; end if;
  update players set progress = p where id = auth.uid();
end $$;

-- Satu akun satu toko: pindah server = buat ulang toko (diamond, dekorasi, karakter, kode tetap)
create or replace function public.relocate_shop(p_name text, p_plot int, p_biz text, p_province text)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players;
begin
  if not valid_province(p_province) then raise exception 'Provinsi tidak valid'; end if;
  if p_biz not in ('kelontong','makan','kakilima') then raise exception 'Usaha tidak valid'; end if;
  if (select count(*) from players where province = p_province and id <> auth.uid()) >= 500 then raise exception 'Server % penuh', p_province; end if;
  update players set province = p_province, plot = p_plot, name = trim(p_name), biz = p_biz, owned = array[p_biz],
    money = 200000, lvl = 1, xp = 0, total_xp = 0, rating = 3, fans = 0, viral = 0, day = 1, last_submit = null, progress = null
  where id = auth.uid() returning * into r;
  if not found then raise exception 'Belum punya toko'; end if;
  return r;
exception when unique_violation then raise exception 'Kavling sudah diambil pemain lain';
end $$;

-- Hall of fame & hadiah peringkat tiap server
create table if not exists public.hall_of_fame (
  month text not null, province text not null, rank int not null,
  player uuid, name text, money bigint, diamonds int,
  primary key (month, province, rank)
);
alter table public.hall_of_fame enable row level security;
drop policy if exists "hof readable" on public.hall_of_fame;
create policy "hof readable" on public.hall_of_fame for select using (true);
grant select on public.hall_of_fame to anon, authenticated;

-- Jalankan sekali tiap pergantian bulan (otomatis lewat pg_cron di bawah)
create or replace function public.close_month()
returns int language plpgsql security definer set search_path = public as $$
declare m text := to_char((now() at time zone 'Asia/Jakarta') - interval '1 day', 'YYYY-MM'); rec record; n int := 0; dia int;
begin
  if exists(select 1 from hall_of_fame where month = m) then return 0; end if;
  for rec in select id, name, province, money, row_number() over (partition by province order by money desc) as rk from players loop
    if rec.rk > 10 then continue; end if;
    dia := case rec.rk when 1 then 300 when 2 then 200 when 3 then 100 else 30 end;
    insert into hall_of_fame values (m, rec.province, rec.rk, rec.id, rec.name, rec.money, dia);
    update players set diamonds = diamonds + dia where id = rec.id; n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.close_month() from public, anon, authenticated;

revoke all on function public.save_progress(jsonb), public.relocate_shop(text,int,text,text) from anon;
grant execute on function public.save_progress(jsonb), public.relocate_shop(text,int,text,text) to authenticated;

-- Jadwal otomatis 00.05 WIB tanggal 1 (= 17.05 UTC hari terakhir bulan sebelumnya).
-- Aktifkan extension pg_cron dulu: Database -> Extensions -> pg_cron.
-- select cron.schedule('kc-close-month', '5 17 28-31 * *', $$ select case when (now() at time zone 'Asia/Jakarta')::date = date_trunc('month', now() at time zone 'Asia/Jakarta')::date then public.close_month() end $$);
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
-- Kampung Cuan v7: modal awal 100rb, referal pakai kode (+200rb), papan juara mingguan + hadiah,
-- top up pertama 2x + Paket Pemula Rp5.000 = 250 diamond, diamond habis pakai (promosi)

alter table public.players alter column money set default 100000;
alter table public.players add column if not exists week_income bigint not null default 0;
alter table public.players add column if not exists week_key text;

create or replace function public.week_key_now() returns text language sql stable as $$
  select to_char(date_trunc('week', now() at time zone 'Asia/Jakarta'), 'YYYY-MM-DD')
$$;

-- Referal: masukkan kode akun teman sekali, keduanya dapat Rp 200.000
create or replace function public.redeem_referral(p_code text)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; refid uuid;
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Buka toko dulu'; end if;
  if r.referred_by is not null then raise exception 'Kamu sudah pernah memakai kode referal'; end if;
  select id into refid from players where code = upper(trim(p_code)) and id <> auth.uid();
  if refid is null then raise exception 'Kode referal tidak ditemukan'; end if;
  update players set money = money + 200000 where id = refid;
  update players set referred_by = refid, money = money + 200000 where id = auth.uid() returning * into r;
  return r;
end $$;

drop function if exists public.create_shop(text,int,text,text,text);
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
  select id into refid from players where code = upper(nullif(trim(p_ref),'')) and id <> auth.uid();
  insert into players(id,username,referred_by,name,province,plot,biz,owned,money,code)
    values (auth.uid(), nullif(uname,''), refid, trim(p_name), p_province, p_plot, p_biz, array[p_biz],
            case when refid is null then 100000 else 300000 end, 'KC' || upper(substr(md5(auth.uid()::text), 1, 6)))
  returning * into r;
  if refid is not null then update players set money = money + 200000 where id = refid; end if;
  return r;
exception when unique_violation then raise exception 'Kavling sudah diambil pemain lain';
end $$;

create or replace function public.relocate_shop(p_name text, p_plot int, p_biz text, p_province text)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players;
begin
  if not valid_province(p_province) then raise exception 'Provinsi tidak valid'; end if;
  if p_biz not in ('kelontong','makan','kakilima') then raise exception 'Usaha tidak valid'; end if;
  if (select count(*) from players where province = p_province and id <> auth.uid()) >= 500 then raise exception 'Server % penuh', p_province; end if;
  update players set province = p_province, plot = p_plot, name = trim(p_name), biz = p_biz, owned = array[p_biz],
    money = 100000, lvl = 1, xp = 0, total_xp = 0, rating = 3, fans = 0, viral = 0, day = 1, last_submit = null, progress = null, week_income = 0
  where id = auth.uid() returning * into r;
  if not found then raise exception 'Belum punya toko'; end if;
  return r;
exception when unique_violation then raise exception 'Kavling sudah diambil pemain lain';
end $$;

-- submit_day sekarang juga menghitung omzet mingguan untuk Papan Juara
create or replace function public.submit_day(p_income bigint, p_cost bigint, p_sold int, p_xp int,
  p_rating numeric, p_fans int, p_viral numeric)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; cap bigint; xcap int; l record; wk text := week_key_now();
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Toko belum dibuat'; end if;
  if r.last_submit is not null and now() - r.last_submit < interval '90 seconds' then
    raise exception 'Terlalu cepat. Satu hari game minimal 90 detik.'; end if;
  cap := (300 + r.fans * 3)::bigint * biz_max_base(r.biz) * 4 + 3500000;
  if p_income < 0 or p_cost < 0 or p_sold < 0 then raise exception 'Angka tidak valid'; end if;
  if p_income > cap then raise exception 'Omzet tidak wajar, ditolak'; end if;
  if p_cost > r.money + p_income then raise exception 'Modal melebihi uang'; end if;
  xcap := 4000 + p_sold * 6 + (p_income / 1000)::int;
  r.total_xp := r.total_xp + least(greatest(p_xp,0), xcap);
  select * into l from level_from_xp(r.total_xp);
  update players set
    money = money + p_income - p_cost, total_xp = r.total_xp, lvl = l.lvl, xp = l.rest,
    rating = least(5, greatest(1, p_rating)), fans = least(greatest(p_fans,0), r.fans + 40), viral = least(100, greatest(0, p_viral)),
    day = day + 1, last_submit = now(),
    week_income = case when week_key = wk then week_income + p_income else p_income end, week_key = wk
  where id = auth.uid() returning * into r;
  return r;
end $$;

-- Diamond habis pakai (promosi endorse)
create or replace function public.use_consumable(p_item text)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; price int := case p_item when 'promo_endorse' then 40 end;
begin
  if price is null then raise exception 'Barang tidak dikenal'; end if;
  select * into r from players where id = auth.uid() for update;
  if r.diamonds < price then raise exception 'Diamond kurang'; end if;
  update players set diamonds = diamonds - price where id = auth.uid() returning * into r;
  return r;
end $$;
create or replace function public.deco_price(p text) returns int language sql immutable as $$
  select case p
    when 'pot' then 0 when 'flower' then 0 when 'bench' then 0 when 'fence' then 0 when 'lamp' then 0
    when 'flag' then 25 when 'cat' then 50 when 'umbrella' then 60 when 'cart' then 70 when 'neon' then 80
    when 'grosir_online' then 150 when 'promo_billboard' then 200
    when 'menu_toraja' then 100 when 'menu_hampers' then 150 when 'menu_tumpeng' then 120 when 'menu_iga' then 160
    when 'menu_seblakj' then 100 when 'menu_thaitea' then 120
    when 'int_karpet' then 40 when 'int_marmer' then 60 when 'int_panel' then 50 when 'int_batik' then 80
    when 'int_ac' then 60 when 'int_lampu' then 30
  end
$$;

-- Top up: pertama kali 2x lipat, Paket Pemula Rp 5.000 = 250 diamond (sekali)
create or replace function public.credit_topup(p_id text, p_code text, p_amount int, p_donator text, p_raw jsonb)
returns int language plpgsql security definer set search_path = public as $$
declare pid uuid; dia int; first boolean;
begin
  if exists(select 1 from topups where id = p_id) then return 0; end if;
  select id into pid from players where code = upper(p_code);
  first := pid is not null and not exists(select 1 from topups where player = pid);
  dia := (p_amount / 1000) * 10;
  if p_amount >= 50000 then dia := dia + dia / 10; end if;
  if first and p_amount >= 5000 and p_amount < 10000 then dia := 250;
  elsif first then dia := dia * 2; end if;
  insert into topups(id, player, code, amount, diamonds, donator, raw) values (p_id, pid, upper(p_code), p_amount, dia, p_donator, p_raw);
  if pid is null then return -1; end if;
  update players set diamonds = diamonds + dia where id = pid;
  return dia;
end $$;

-- Hadiah Papan Juara mingguan per server (jalankan Senin 00.05 WIB)
create table if not exists public.weekly_winners (
  week text not null, province text not null, rank int not null, player uuid, name text, income bigint, money_prize bigint, diamonds int,
  primary key (week, province, rank));
alter table public.weekly_winners enable row level security;
drop policy if exists "ww readable" on public.weekly_winners;
create policy "ww readable" on public.weekly_winners for select using (true);
grant select on public.weekly_winners to anon, authenticated;

create or replace function public.close_week()
returns int language plpgsql security definer set search_path = public as $$
declare wk text := to_char(date_trunc('week', (now() at time zone 'Asia/Jakarta') - interval '1 day'), 'YYYY-MM-DD'); rec record; n int := 0; m bigint; d int;
begin
  if exists(select 1 from weekly_winners where week = wk) then return 0; end if;
  for rec in select id, name, province, week_income, row_number() over (partition by province order by week_income desc) rk
             from players where week_key = wk and week_income > 0 loop
    if rec.rk > 100 then continue; end if;
    m := case when rec.rk = 1 then 2000000 when rec.rk = 2 then 1500000 when rec.rk = 3 then 1000000 when rec.rk <= 10 then 500000 else 100000 end;
    d := case when rec.rk = 1 then 100 when rec.rk = 2 then 60 when rec.rk = 3 then 40 when rec.rk <= 10 then 10 else 0 end;
    insert into weekly_winners values (wk, rec.province, rec.rk, rec.id, rec.name, rec.week_income, m, d);
    update players set money = money + m, diamonds = diamonds + d where id = rec.id; n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.close_week() from public, anon, authenticated;
revoke all on function public.redeem_referral(text), public.use_consumable(text), public.create_shop(text,int,text,text,text) from anon;
grant execute on function public.redeem_referral(text), public.use_consumable(text), public.create_shop(text,int,text,text,text) to authenticated;
-- Jadwal (aktifkan pg_cron): Senin 00.05 WIB = Minggu 17.05 UTC
-- select cron.schedule('kc-close-week', '5 17 * * 0', $$ select public.close_week() $$);
-- Kampung Cuan v8: status online & halaman peta, misi kampung (bersama satu server),
-- proyek pembangunan kampung (donasi + iuran kampung), dekorasi baru.

alter table public.players add column if not exists last_seen timestamptz;

create or replace function public.heartbeat() returns void language sql security definer set search_path = public as $$
  update players set last_seen = now() where id = auth.uid();
$$;
create or replace function public.save_progress(p jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if length(p::text) > 40000 then raise exception 'Data progres terlalu besar'; end if;
  update players set progress = p, last_seen = now() where id = auth.uid();
end $$;

-- Penjualan seluruh server per hari (untuk misi kampung)
create table if not exists public.server_daily (
  province text not null, day date not null, sold bigint not null default 0, income bigint not null default 0,
  primary key (province, day));
alter table public.server_daily enable row level security;
drop policy if exists "sd readable" on public.server_daily;
create policy "sd readable" on public.server_daily for select using (true);

-- Proyek pembangunan kampung per server
create table if not exists public.kampung_projects (
  province text not null, idx int not null, raised bigint not null default 0, done_at timestamptz,
  primary key (province, idx));
create table if not exists public.donations (
  id bigserial primary key, province text not null, idx int not null, player uuid references public.players(id) on delete set null,
  name text, amount bigint not null, created_at timestamptz not null default now());
alter table public.kampung_projects enable row level security;
alter table public.donations enable row level security;
drop policy if exists "kp readable" on public.kampung_projects;
create policy "kp readable" on public.kampung_projects for select using (true);
drop policy if exists "dn readable" on public.donations;
create policy "dn readable" on public.donations for select using (true);

create or replace function public.project_target(i int) returns bigint language sql immutable as $$
  select case i when 0 then 500000000 when 1 then 1000000000 when 2 then 2000000000 end
$$;
-- tambahkan dana ke proyek yang sedang berjalan di provinsi itu
create or replace function public.add_project_fund(p_province text, p_amount bigint, p_player uuid, p_name text)
returns void language plpgsql security definer set search_path = public as $$
declare cur int; tgt bigint; r record;
begin
  if p_amount <= 0 then return; end if;
  select coalesce(max(idx) filter (where done_at is not null) + 1, 0) into cur from kampung_projects where province = p_province;
  tgt := project_target(cur); if tgt is null then return; end if;
  insert into kampung_projects(province, idx, raised) values (p_province, cur, p_amount)
    on conflict (province, idx) do update set raised = kampung_projects.raised + p_amount
    returning * into r;
  if r.raised >= tgt and r.done_at is null then update kampung_projects set done_at = now() where province = p_province and idx = cur; end if;
  if p_player is not null then insert into donations(province, idx, player, name, amount) values (p_province, cur, p_player, p_name, p_amount); end if;
end $$;
revoke all on function public.add_project_fund(text,bigint,uuid,text) from public, anon, authenticated;

create or replace function public.donate(p_amount bigint)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players;
begin
  if p_amount < 10000 then raise exception 'Minimal sumbangan Rp 10.000'; end if;
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Buka toko dulu'; end if;
  if r.money < p_amount then raise exception 'Uang tersimpan belum cukup (tutup buku dulu supaya omzet hari ini masuk)'; end if;
  update players set money = money - p_amount where id = auth.uid() returning * into r;
  perform add_project_fund(r.province, p_amount, r.id, r.name);
  return r;
end $$;

create or replace view public.donor_board with (security_invoker = true) as
  select province, name, sum(amount)::bigint as total from public.donations group by province, player, name order by total desc;

drop view if exists public.server_stats;
create view public.server_stats with (security_invoker = true) as
  select p.province, count(*)::int as players,
         count(*) filter (where p.last_seen > now() - interval '10 minutes')::int as online,
         (select count(*) from kampung_projects k where k.province = p.province and k.done_at is not null)::int as projects_done,
         (select coalesce(max(idx) filter (where done_at is not null) + 1, 0) from kampung_projects k where k.province = p.province) as project_idx,
         (select raised from kampung_projects k where k.province = p.province and k.done_at is null order by idx limit 1) as project_raised
  from public.players p group by p.province;

-- submit_day: + iuran kampung (p_tax) masuk ke proyek, + penjualan server harian
drop function if exists public.submit_day(bigint,bigint,int,int,numeric,int,numeric);
create or replace function public.submit_day(p_income bigint, p_cost bigint, p_sold int, p_xp int,
  p_rating numeric, p_fans int, p_viral numeric, p_tax bigint default 0)
returns public.players language plpgsql security definer set search_path = public as $$
declare r public.players; cap bigint; xcap int; l record; wk text := week_key_now(); d date := (now() at time zone 'Asia/Jakarta')::date;
begin
  select * into r from players where id = auth.uid() for update;
  if not found then raise exception 'Toko belum dibuat'; end if;
  if r.last_submit is not null and now() - r.last_submit < interval '90 seconds' then
    raise exception 'Terlalu cepat. Satu hari game minimal 90 detik.'; end if;
  cap := (300 + r.fans * 3)::bigint * biz_max_base(r.biz) * 5 + 3500000;
  if p_income < 0 or p_cost < 0 or p_sold < 0 or p_tax < 0 then raise exception 'Angka tidak valid'; end if;
  if p_income > cap then raise exception 'Omzet tidak wajar, ditolak'; end if;
  if p_cost > r.money + p_income then raise exception 'Modal melebihi uang'; end if;
  if p_tax > p_cost then raise exception 'Iuran tidak valid'; end if;
  xcap := 4000 + p_sold * 6 + (p_income / 1000)::int;
  r.total_xp := r.total_xp + least(greatest(p_xp,0), xcap);
  select * into l from level_from_xp(r.total_xp);
  update players set
    money = money + p_income - p_cost, total_xp = r.total_xp, lvl = l.lvl, xp = l.rest,
    rating = least(5, greatest(1, p_rating)), fans = least(greatest(p_fans,0), r.fans + 40), viral = least(100, greatest(0, p_viral)),
    day = day + 1, last_submit = now(), last_seen = now(),
    week_income = case when week_key = wk then week_income + p_income else p_income end, week_key = wk
  where id = auth.uid() returning * into r;
  insert into server_daily(province, day, sold, income) values (r.province, d, p_sold, p_income)
    on conflict (province, day) do update set sold = server_daily.sold + p_sold, income = server_daily.income + p_income;
  perform add_project_fund(r.province, p_tax, null, null);
  return r;
end $$;

-- dekorasi baru (dibeli pakai uang/hadiah login) + perabot diamond
create or replace function public.deco_price(p text) returns int language sql immutable as $$
  select case p
    when 'pot' then 0 when 'flower' then 0 when 'bench' then 0 when 'fence' then 0 when 'lamp' then 0
    when 'lampion' then 0 when 'lampuhias' then 0 when 'mural' then 0 when 'airmancur' then 0 when 'patungemas' then 0
    when 'flag' then 25 when 'cat' then 50 when 'umbrella' then 60 when 'cart' then 70 when 'neon' then 80
    when 'grosir_online' then 150 when 'promo_billboard' then 200
    when 'menu_toraja' then 100 when 'menu_hampers' then 150 when 'menu_tumpeng' then 120 when 'menu_iga' then 160
    when 'menu_seblakj' then 100 when 'menu_thaitea' then 120
    when 'int_karpet' then 40 when 'int_marmer' then 60 when 'int_panel' then 50 when 'int_batik' then 80
    when 'int_ac' then 60 when 'int_lampu' then 30 when 'int_akuarium' then 50
  end
$$;

grant select on public.server_daily, public.kampung_projects, public.donations, public.donor_board, public.server_stats to anon, authenticated;
revoke all on function public.heartbeat(), public.donate(bigint), public.submit_day(bigint,bigint,int,int,numeric,int,numeric,bigint) from anon;
grant execute on function public.heartbeat(), public.donate(bigint), public.submit_day(bigint,bigint,int,int,numeric,int,numeric,bigint) to authenticated;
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

-- =====================================================================
-- Kampung Cuan v14: pindah server dimatikan. Setelah akun membuat toko, provinsinya tetap.
-- Aman dijalankan ulang.
-- =====================================================================
revoke all on function public.relocate_shop(text,int,text,text,int) from public, anon, authenticated;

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

-- =====================================================================
-- Kampung Cuan v16: 38 provinsi (tambah Papua Barat Daya, Papua Selatan, Papua Tengah, Papua Pegunungan).
-- Aman dijalankan ulang.
-- =====================================================================
create or replace function public.valid_province(p text) returns boolean language sql immutable as $$
  select p = any(array['Aceh','Sumatera Utara','Sumatera Barat','Riau','Kepulauan Riau','Jambi','Sumatera Selatan',
    'Kepulauan Bangka Belitung','Bengkulu','Lampung','DKI Jakarta','Jawa Barat','Banten','Jawa Tengah','DI Yogyakarta',
    'Jawa Timur','Bali','Nusa Tenggara Barat','Nusa Tenggara Timur','Kalimantan Barat','Kalimantan Tengah',
    'Kalimantan Selatan','Kalimantan Timur','Kalimantan Utara','Sulawesi Utara','Gorontalo','Sulawesi Tengah',
    'Sulawesi Barat','Sulawesi Selatan','Sulawesi Tenggara','Maluku','Maluku Utara','Papua Barat','Papua Barat Daya',
    'Papua','Papua Selatan','Papua Tengah','Papua Pegunungan'])
$$;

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

-- =====================================================================
-- Kampung Cuan v19: peringkat bulanan nasional dibuka mulai November 2026 (rilis awal).
-- Top 10 November mendapat skin juara + diamond + uang saat bulan ditutup 1 Desember.
-- Aman dijalankan ulang.
-- =====================================================================
delete from public.app_config where key = 'month_start' and value > '2026-11';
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

-- =====================================================================
-- Kampung Cuan v20: peringkat bulanan #11–100 juga dapat skin juara (Kios Bintang),
-- tingkatnya di bawah Ruko Perunggu. Aman dijalankan ulang.
-- =====================================================================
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
    dd := case when n = 1 then 2500 when n = 2 then 1800 when n = 3 then 1300 when n <= 10 then 800 else 500 end;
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
-- kapasitas pemain per desa (bisa diubah lewat app_config key 'village_cap')
create or replace function public.village_capacity() returns int language sql stable security definer set search_path = public as $$
  select cfg_int('village_cap', 25)
$$;

-- Pindahkan semua toko aktif ke tata letak baru: per provinsi, urut desa lama lalu tanggal daftar,
-- 25 pemain per desa, kavling paling dekat alun-alun lebih dulu. Progres, uang, skin tidak berubah.
do $$
declare plots int[];
begin
  if not exists (select 1 from public.players where not closed and not valid_plot(plot)) then return; end if;   -- sudah dimigrasi
  select array_agg(g order by power((g % 49) - 24, 2) + power((g / 49) - 24, 2), g) into plots
    from generate_series(0, 2400) g where valid_plot(g);
  update public.players set village = -village where not closed;   -- lepas dulu supaya indeks unik tidak bentrok
  with ranked as (
    select id, row_number() over (partition by province order by -village, created_at, id) as rn
      from public.players where not closed)
  update public.players p
     set village = ((r.rn - 1) / village_capacity() + 1)::int,
         plot = plots[((r.rn - 1) % village_capacity() + 1)::int]
    from ranked r where p.id = r.id;
end $$;
-- toko tutup yang kavling lamanya tidak sah lagi: biarkan, saat buka lagi pemain memilih kavling baru (reopen_shop memeriksa valid_plot)

-- ===================== v3 build 3: hadiah diamond =====================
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

-- ===================== v3 build 4: mingguan #11-100 = 50 diamond =====================
-- v3 build 4: hadiah diamond mingguan provinsi #11-100 jadi 50.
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
    dd := case when rec.rk = 1 then 500 when rec.rk = 2 then 350 when rec.rk = 3 then 250 when rec.rk <= 10 then 175 else 50 end;
    insert into weekly_winners(week, province, rank, player, name, income, money_prize, diamonds) values (wk, rec.province, rec.rk, rec.id, rec.name, rec.week_income, m, dd);
    update players set money = money + m, diamonds = diamonds + dd where id = rec.id; n := n + 1;
  end loop;
  if n = 0 then insert into weekly_winners(week, province, rank, player, name, income, money_prize, diamonds) values (wk, '-', 0, null, null, 0, 0, 0); end if;
  return n;
end $$;
