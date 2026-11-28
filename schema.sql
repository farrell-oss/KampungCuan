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
