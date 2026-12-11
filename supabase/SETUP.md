# Supabase Setup

This app uses Vite and `@supabase/supabase-js`. Next.js helpers such as `@supabase/ssr` and middleware do not apply.

## Apply database migrations

Rotate the database password exposed in chat before linking the project. Do not put it in `.env.local`, source code, or chat.

```bash
npx supabase login
npx supabase link --project-ref lshttcpcobhfolpkljoj
npx supabase db push --remote
```

Run commands from this repository. Rotate the database password exposed in chat before pushing. The CLI prompts for it locally. Migrations create the application schema, school row, institution-scoped portfolio table, and role permissions.

## Create administrator accounts

1. In Supabase Dashboard, open **Authentication → Users** and add `admin@gmail.com` and `superadmin@gmail.com` with the passwords you chose. Keep passwords out of source and chat.
2. Open **SQL Editor** and run this query to assign read-only and superadministrator roles:

```sql
INSERT INTO public.profiles (
  id,
  institution_id,
  email,
  full_name,
  role,
  is_active
)
SELECT
  auth_user.id,
  institution.id,
  auth_user.email,
  CASE lower(auth_user.email)
    WHEN 'admin@gmail.com' THEN 'Administrator'
    ELSE 'Super Administrator'
  END,
  CASE lower(auth_user.email)
    WHEN 'admin@gmail.com' THEN 'administrator'
    ELSE 'superadministrator'
  END,
  true
FROM auth.users AS auth_user
JOIN public.institutions AS institution ON institution.code = 'DWPS-BANDA'
WHERE lower(auth_user.email) IN ('admin@gmail.com', 'superadmin@gmail.com')
ON CONFLICT (id) DO UPDATE
SET institution_id = EXCLUDED.institution_id,
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role,
    is_active = true;
```

3. Ensure Supabase Auth allows `http://localhost:5173/**` and your deployed site's URL.
4. Sign in as `superadmin@gmail.com` first. This first authorized load seeds the sheet-backed Class 8 roster.
5. Sign in as `admin@gmail.com` to view records without editing them.

Superadministrator and assigned class-teacher roles can edit. Administrator role can only read. Google sign-in is removed from the app; disable the Google provider in Supabase if it was enabled.

The browser uses only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Never put a database password or secret/service-role key in frontend variables.
