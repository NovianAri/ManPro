# RumaBaca MVP – Audit Fixes

This revision addresses the first data-integrity pass.

## Changes
- Replaced hardcoded Tracker summary/chart values with calculations from saved digital reading sessions and physical reading logs.
- Avoided double-counting physical reading duration by aggregating physical time from `PhysicalReadingLog` only, even though a mirrored physical session remains available for the existing history UI.
- Calculated unique page positions by merging overlapping page ranges per book and format.
- Calculated reading-day count from activity dates and made week/month/all-time filters affect the selected data period.
- Updated Reader active time to start at zero for a new session, use the actual session start timestamp, save exact active seconds, and guard against duplicate completion submissions.
- Set the initial session page to the actual starting page instead of assuming six pages had already been read.
- Preserved the user's existing progress-sharing preference instead of forcing sharing on every autosave.
- Updated room progress synchronization to target rooms associated with the book rather than hardcoding `room-1`.

## Important limitations
- This is still a local prototype using `localStorage` and a mock user. It is not multi-user or cross-device synchronized.
- Seed/sample records remain available for prototype screens and may contribute to statistics according to their timestamps. They are not proof of real user activity.
- Automated build/lint verification could not be completed in this environment because dependencies were not installed successfully. Run `npm install`, then `npm run lint` and `npm run build` locally before deploying.
