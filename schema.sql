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

revoke all on function public.create_shop(text,int,text,text), public.submit_day, public.like_shop, public.log_choice from anon;
grant execute on function public.create_shop(text,int,text,text), public.submit_day, public.like_shop, public.log_choice to authenticated;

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

create or replace view public.server_stats with (security_invoker = true) as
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
