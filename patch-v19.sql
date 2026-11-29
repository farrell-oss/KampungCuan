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
