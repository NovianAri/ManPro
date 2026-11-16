# RumaBaca – Feature Development Roadmap

Scope: all application layers (UI, application logic, Supabase data, access policies, and verification).

## Product direction

Keep the original RumaBaca segments: university-age/casual readers (e.g. Twiska) and active readers/literacy advocates (e.g. Kia). Core features:
1. Tracking
2. Add Friends
3. Read with Friends
4. In-App Book Library

## Current implementation snapshot from this source archive

| Area | Current state | Main gap |
|---|---|---|
| Authentication | Supabase Auth | Profile identity is not consistently used throughout the app |
| In-App Book Library | Local seed catalog, public-book search, reader, user works | Bookmarks/progress/user works are local; content rights and source metadata need clear validation |
| Tracking | Reader timer, local sessions, physical logs, calculated dashboard | Mock user/local storage; exiting Reader does not reliably save a completed session; Supabase reading_logs covers only physical/manual log service |
| Add Friends | Added in this revision | Requires the SQL migration below to be applied in Supabase; no live runtime verification yet |
| Read with Friends | Room discovery/detail/create, progress cards, reflections/replies/likes | Seeded rooms and mock members; no persistent multi-user room membership/invitations/realtime progress/comments |

## Delivery sequence

### P0 – Complete the core product loop
- [x] Add Friends UI: discover/search profiles, send requests, incoming/outgoing requests, accept/reject, friends list, unfriend.
- [x] Add Supabase schema/RLS migration for profiles and friend requests.
- [ ] Verify profile creation for both new and existing accounts in the connected Supabase project.
- [ ] Replace mock identity in Tracker, Reader, Settings, Home, and Room pages with the authenticated Supabase user.
- [ ] Persist digital reading sessions and book progress per authenticated user.
- [ ] Ensure leaving Reader ends and saves the current session exactly once.
- [ ] Persist reading rooms, membership, invitations, shared progress, reflections, replies, and likes in Supabase.
- [ ] Add room membership controls and invite friends from the accepted friends list.

### P1 – Complete supporting engagement
- [ ] Friend privacy and profile editing.
- [ ] Reading goals and streak calculations based on verified user sessions.
- [ ] Reading-room membership management and progress-sharing preferences.
- [ ] Reliable empty, loading, duplicate, stale-data, and failure states.

### P2 – Optional enhancements from the PRD
- [ ] Share reading progress.
- [ ] Chapter-based discussion.

Out of scope from the PRD: automatic notifications, direct messaging, and competitive leaderboards.

## Add Friends setup

Apply `supabase/migrations/202611160001_add_friends.sql` in the Supabase SQL Editor. It creates `profiles` and `friend_requests`, adds RLS policies, creates profiles for new Auth users, and backfills profiles for existing Auth users.

The frontend uses the Supabase publishable/anon key and relies on RLS. Never put a service-role key in browser code.

## Verification status

This archive could not be type-checked or built in the editing environment because npm dependencies could not be fully installed (the package registry request timed out and the missing package was not cached). Run `npm ci`, `npm run lint`, and `npm run build` after applying the migration and configuring `.env.local` before deploying.
