-- Slack notifications for the temporary DM (2026-12-01)
-- Run AFTER sql/temp-dms.sql (the trigger reads public.temp_dms). Safe to run again.
-- Slides sent or revised in a team now also notify that team's temporary DM while their window is open,
-- next to the team's DMs. A temporary DM is never told about their own slides (notify_enqueue skips your own action).
-- Same function as in sql/notifications.sql, only the recipient loop changed.

create or replace function public.notify_slide_shots() returns trigger
  language plpgsql security definer set search_path = public
as $$
declare ok text := regexp_replace(new.project, '\D', '', 'g'); actor uuid := coalesce(auth.uid(), new.designer_id);
        prev text; dm uuid; ev text;
begin
  begin
    if tg_op = 'INSERT' then
      if new.team is null then return new; end if;
      ev := case when new.version > 1 then 'slide_revised' else 'slide_sent' end;
      if new.version > 1 then
        select s.status into prev from public.slide_shots s
         where s.file_key = new.file_key and s.slide_id = new.slide_id and s.version = new.version - 1 limit 1;
      end if;
      for dm in select d.user_id from public.design_managers d join public.profiles p on p.user_id = d.user_id
                 where p.team = new.team                                         -- tag team: own team's DMs only
                union                                                            -- and the team's temporary DM right now
                select t.user_id from public.temp_dms t
                 where t.team = new.team and t.revoked_at is null and now() >= t.starts_at and now() < t.ends_at loop
        perform public.notify_enqueue(ev, dm, actor, ok,
          jsonb_build_object('shot_id', new.id, 'slide_number', new.slide_number, 'version', new.version,
                             'designer', new.designer, 'team', new.team, 'prev_status', prev,
                             'alternative_of', new.alternative_of),
          coalesce(new.designer_id::text, new.designer));
      end loop;
    elsif tg_op = 'UPDATE' and new.status is distinct from old.status and new.status in ('changes', 'approved') then
      perform public.notify_enqueue(case new.status when 'changes' then 'changes_requested' else 'approved' end,
        new.designer_id, auth.uid(), ok,
        jsonb_build_object('shot_id', new.id, 'slide_number', new.slide_number, 'version', new.version,
                           'reviewer', new.reviewed_by, 'alternative_of', new.alternative_of));
    end if;
  exception when others then
    raise warning 'notify_slide_shots: %', sqlerrm;
  end;
  return new;
end $$;

drop trigger if exists notify_slide_shots on public.slide_shots;
create trigger notify_slide_shots after insert or update of status on public.slide_shots
  for each row execute function public.notify_slide_shots();
