-- =====================================================================
-- Kampung Cuan v14: pindah server dimatikan. Setelah akun membuat toko, provinsinya tetap.
-- Aman dijalankan ulang.
-- =====================================================================
revoke all on function public.relocate_shop(text,int,text,text,int) from public, anon, authenticated;
