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
