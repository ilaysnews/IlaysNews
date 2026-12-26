# ILAYS NEWS

Responsive editorial website with a Supabase-powered article CMS.

## Admin access
- Visit `/admin` and sign in with a Supabase Auth email/password account.
- The website provides **no public sign-up form**. Also disable public registrations in Supabase Dashboard → Authentication → Settings (User Signups / Allow new users to sign up), so the Auth API cannot accept self-registration.
- A project owner creates editor accounts in Supabase Dashboard → Authentication → Users → Add user (or sends an invite).
- Then approve the account by inserting its Auth user UUID into the allow-list:
  ```sql
  insert into public.admin_users (user_id) values ('AUTH_USER_UUID');
  ```
- Find the UUID in Authentication → Users. Do not share a password with anyone.
- Only approved UUIDs can create, edit, publish, delete articles, or upload images.

## Supabase
- Project URL and the public publishable key are in `supabase-config.js`. Publishable keys are intended for browser use; never put a service-role/secret key in frontend files.
- Database migration: `supabase/migrations/20261226100000_create_ilays_news_cms.sql`
- RLS is enabled for `articles` and `admin_users`; the `article-images` bucket is public-read and admin-write.
- Homepage reads published articles; each story opens at `/article/<slug>`.

## Local preview
Serve the repository root with any static web server. The Supabase-backed feed and CMS require internet access.
