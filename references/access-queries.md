# Access-control evidence: the questions, and the queries that answer them

Run these against the live project, read-only, one statement at a time, and save each answer as its own evidence file. Write the answer as a filtered table, never as a whole API response (auth config carries SMTP passwords).

How to run, in order of preference:

1. The platform's read-only SQL interface (Supabase: Dashboard SQL editor, or the Management API `database/query` endpoint).
2. `psql` with a **read-only** connection string.
3. A read-only MCP/database tool available to the agent.

Never run one of these against a product you are allowed to write to without a `begin read only;` guard, and never copy production rows into evidence.

Adjust the schema list and the ownership-helper regexes to this project's vocabulary. Note them in the audit's `PLAYBOOK.md`.

## 1 · Tables: RLS on, how many policies, and what the browser roles were granted directly

Supabase grants `anon`/`authenticated` on new tables in `public` by default. Policies without revokes are an open door, and a functions-only design may have zero policies on purpose: the grants are the gate.

```sql
select n.nspname as schema, c.relname as tbl, c.relrowsecurity as rls,
  (select count(*) from pg_policies p
     where p.schemaname = n.nspname and p.tablename = c.relname) as policies,
  (select string_agg(distinct grantee || ':' || privilege_type, ',')
     from information_schema.role_table_grants g
    where g.table_schema = n.nspname and g.table_name = c.relname
      and grantee in ('anon','authenticated','PUBLIC')) as browser_grants
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where c.relkind in ('r','v','m','p')
  and n.nspname not in ('pg_catalog','information_schema','auth','storage','realtime',
                        'vault','extensions','graphql','graphql_public','supabase_functions',
                        'supabase_migrations','pgbouncer','net','cron','pgsodium')
order by 1, 2;
```

## 2 · Can the browser roles reach each schema at all

```sql
select nspname,
  has_schema_privilege('anon', oid, 'USAGE') as anon,
  has_schema_privilege('authenticated', oid, 'USAGE') as authenticated
from pg_namespace
where nspname not like 'pg_%' and nspname <> 'information_schema';
```

## 3 · Every function a browser can call, flagged by whether its body names an ownership or permission check

Any definer row with all three flags false: read it by hand. That list is the finding, not the count.

```sql
select n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) as args,
  p.prosecdef as definer,
  has_function_privilege('anon', p.oid, 'execute') as anon,
  p.prosrc ~ 'auth\.uid\(\)' as uid,
  p.prosrc ~ '(require|has)_perm|is_admin|role' as perm,
  p.prosrc ~ 'owns|is_mine|owner\s*=' as owns,
  coalesce(array_to_string(p.proconfig, ','), '') as config
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname in ('public')
  and has_function_privilege('authenticated', p.oid, 'execute')
order by anon desc, uid, perm, owns, 2;
```

## 4 · Definer functions with no pinned `search_path`

```sql
select n.nspname, p.proname
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where p.prosecdef
  and n.nspname not in ('pg_catalog','auth','storage','extensions','graphql','vault','pgsodium','realtime')
  and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%');
```

## 5 · The LIVE body of a function

Migrations may have redefined it several times, so the repository is an unreliable witness. Substitute the function you care about:

```sql
select pg_get_functiondef('public.<function_name>'::regproc);
```

## 6 · Storage buckets that are public

```sql
select id, public from storage.buckets;
```
