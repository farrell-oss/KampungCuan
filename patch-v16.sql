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
