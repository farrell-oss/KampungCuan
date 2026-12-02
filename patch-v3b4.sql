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
