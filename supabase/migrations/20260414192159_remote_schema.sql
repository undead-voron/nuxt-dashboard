set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.get_task_analytics()
 RETURNS json
 LANGUAGE sql
 SECURITY DEFINER
AS $function$
with stats as (
  select
    count(*) as total,
    count(*) filter (where status = 'done') as completed,
    count(*) filter (where status = 'pending') as pending,
    count(*) filter (where status = 'in_progress') as in_progress
  from tasks
  where user_id = auth.uid()
),
by_date as (
  select
    date(created_at) as date,
    count(*) filter (where status = 'done') as value
  from tasks
  where user_id = auth.uid()
  group by date
  order by date
)
select json_build_object(
  'total', stats.total,
  'completed', stats.completed,
  'completionRate',
    case
      when stats.total = 0 then 0
      else stats.completed::float / stats.total
    end,
  'byStatus', json_build_object(
    'pending', stats.pending,
    'in_progress', stats.in_progress,
    'done', stats.completed
  ),
  'completedByDate',
    coalesce(
      (select json_agg(by_date) from by_date),
      '[]'::json
    )
)
from stats;
$function$
;

CREATE OR REPLACE FUNCTION public.get_task_analytics(p_user_id uuid)
 RETURNS json
 LANGUAGE sql
 SECURITY DEFINER
AS $function$
WITH stats AS (
  SELECT
    count(*) AS total,
    count(*) FILTER (WHERE status = 'done') AS completed,
    count(*) FILTER (WHERE status = 'pending') AS pending,
    count(*) FILTER (WHERE status = 'in_progress') AS in_progress
  FROM tasks
  WHERE user_id = p_user_id
),
by_date AS (
  SELECT
    date(created_at) AS date,
    count(*) FILTER (WHERE status = 'done') AS value
  FROM tasks
  WHERE user_id = p_user_id
  GROUP BY date
  ORDER BY date
)
SELECT json_build_object(
  'total', stats.total,
  'completed', stats.completed,
  'completionRate',
    CASE
      WHEN stats.total = 0 THEN 0
      ELSE stats.completed::float / stats.total
    END,
  'byStatus', json_build_object(
    'pending', stats.pending,
    'in_progress', stats.in_progress,
    'done', stats.completed
  ),
  'completedByDate',
    coalesce(
      (SELECT json_agg(by_date) FROM by_date),
      '[]'::json
    )
)
FROM stats;
$function$
;


