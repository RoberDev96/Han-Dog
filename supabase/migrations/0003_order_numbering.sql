create or replace function public.next_daily_order_number()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_next integer;
begin
  insert into public.order_counters (day, last_number)
  values (current_date, 1)
  on conflict (day) do update
    set last_number = public.order_counters.last_number + 1
  returning last_number into v_next;

  return v_next;
end;
$$;

revoke all on function public.next_daily_order_number() from public, anon, authenticated;
grant execute on function public.next_daily_order_number() to service_role;
