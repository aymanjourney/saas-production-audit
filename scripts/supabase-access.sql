-- Access-control evidence for any Supabase (Postgres + PostgREST) project. SELECT only.
-- Run each statement separately (the Management API returns the last result only), and save each
-- answer as its own evidence file. Adjust the schema list to the project's schemas.

-- 1. Tables: RLS on, how many policies, and what the browser roles were granted DIRECTLY.
--    Supabase grants anon/authenticated on new public tables by default; policies without revokes
--    are an open door, and a functions-only design may have zero policies on purpose.
select n.nspname as schema, c.relname as tbl, c.relrowsecurity as rls,
  (select count(*) from pg_policies p where p.schemaname = n.nspname and p.tablename = c.relname) as policies,
  (select string_agg(distinct grantee || ':' || privilege_type, ',') from information_schema.role_table_grants g
    where g.table_schema = n.nspname and g.table_name = c.relname and grantee in ('anon','authenticated','PUBLIC')) as browser_grants
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where c.relkind in ('r','v','m','p') and n.nspname not in ('pg_catalog','information_schema','auth','storage','realtime','vault','extensions','graphql','graphql_public','supabase_functions','supabase_migrations','pgbouncer','net','cron','pgsodium')
order by 1, 2;

-- 2. Can the browser roles reach each schema at all.
select nspname, has_schema_privilege('anon', oid, 'USAGE') anon, has_schema_privilege('authenticated', oid, 'USAGE') authenticated
from pg_namespace where nspname not like 'pg_%' and nspname <> 'information_schema';

-- 3. Every function a browser can call, flagged by whether its body names an ownership or permission
--    check. Tune the regexes to the project's helpers. Any definer row with all three false: read by hand.
select n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) args, p.prosecdef definer,
  has_function_privilege('anon', p.oid, 'execute') anon,
  p.prosrc ~ 'auth\.uid\(\)' uid,
  p.prosrc ~ '(require|has)_perm|is_admin|role' perm,
  p.prosrc ~ 'owns|is_mine|owner\s*=' owns,
  coalesce(array_to_string(p.proconfig, ','), '') config
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname in ('public') and has_function_privilege('authenticated', p.oid, 'execute')
order by anon desc, uid, perm, owns, 2;

-- 4. Definer functions with no pinned search_path.
select n.nspname, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where p.prosecdef and n.nspname not in ('pg_catalog','auth','storage','extensions','graphql','vault','pgsodium','realtime')
  and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%');

-- 5. The LIVE body of a function (migrations may redefine it several times).
-- select pg_get_functiondef('public.<name>'::regproc);

-- 6. Storage buckets that are public.
select id, public from storage.buckets;
