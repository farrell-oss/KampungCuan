-- patch-v3: perubahan database yang ikut rilis publik v3 (sedang diuji di testing v2.1+). Jalankan sekali di database publik saat rilis v3.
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
