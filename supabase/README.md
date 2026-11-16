# Supabase setup for RumaBaca

## Add Friends migration

1. Open the Supabase project used by RumaBaca.
2. Open **SQL Editor** and create a new query.
3. Copy and run `migrations/202611160001_add_friends.sql`.
4. Confirm that the `profiles` and `friend_requests` tables exist under the public schema.
5. Sign in to RumaBaca and open **Add Friends**. The page will load the current user's profile and friend-request lists.

The migration creates public-to-authenticated profile discovery (only profile fields are queried by the app), friend-request policies, and a profile trigger for new Supabase Auth users. It also backfills profiles for accounts that already existed before the migration.

Do not put a Supabase service-role key in the frontend. The app must use the publishable/anon key with Row Level Security enabled.
