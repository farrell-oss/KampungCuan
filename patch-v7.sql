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
