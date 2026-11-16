<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/4b71297c-e05a-43f2-bc68-1143c000ece4

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Supabase Authentication

Email/password signup and login use Supabase Auth. Configure `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` in your local environment using the Supabase project URL and its
publishable (or legacy anon) key.

To allow new accounts, enable email authentication and the option to allow new users to sign up in
the Supabase project's Authentication settings. If email confirmation is enabled, configure the
project's Site URL and allowed redirect URLs for both the local development origin and deployed
app URL. Confirmed and existing users continue to use the same login flow.

## RumaBaca feature development

See [FEATURE_ROADMAP.md](./FEATURE_ROADMAP.md) for the current implementation snapshot and development sequence.

The Add Friends feature requires the SQL migration at `supabase/migrations/202611160001_add_friends.sql`. Apply it in the Supabase SQL Editor before using the `/friends` page.
