# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Replace the placeholder card content in each feature component with React 19 states for loading, empty data, success, and API errors. Use `src/api/client.ts` and its `getJson` helper for every request; keep `/api`-relative URLs for the Vite proxy and retain `VITE_API_BASE_URL` for explicit overrides. Use React Router paths already defined in `App.tsx`, Bootstrap classes, and role/status/alert text that the contract tests can reach accessibly.
- Logic tier decision: Keep routes limited to parsing HTTP requests and delegating work to explicit functions in `octofitService.ts`. Put input and reference validation, computed values, aggregation, and workout matching in services. Attach a deliberate `status` to application errors (400 for malformed input, 404 for missing records) and let the existing Express error middleware produce the JSON 4xx response instead of allowing Mongoose cast errors to become 500s.
- Data tier decision: Complete Mongoose validation in the model schemas, using ObjectId references for users, teams, and team members. Preserve the shared database configuration in `src/config/database.ts`; do not open separate connections in routes or services. Seed stable demo users, teams, activities, and workouts with upserts, keep unrelated records intact, and remove a moved demo user's ID from the previous team's membership list.
- Activity tracking approach: POST input contains `userId`, `teamId`, `type`, and `minutes`. Verify both IDs with Mongoose's ObjectId validation and confirm that both referenced records exist before creating anything. Require a non-empty type and a positive finite number of minutes; assign `points` equal to `minutes` for this tier and set `occurredAt` to the server creation time. Return and list the lean activity response with the submitted user/team relationships and computed fields.
- Team management approach: Validate `name` and `mascot` in the Mongoose schemas and reject a missing/blank team name with 400 in the service. Default `members` to an empty array, accept existing member ObjectIds, and expose member IDs when creating or listing teams. Update neither the team nor its members through route code outside the service.
- Leaderboard approach: Aggregate activities with MongoDB by team ObjectId, sum each team's `points`, join the team name, sort descending by `totalPoints`, and assign a 1-based rank after sorting. Name ties deterministically by team name so the ordering is stable. The response shape is `{ teamName, totalPoints, rank }`.
- Workout suggestions approach: Decode the email route parameter, find the matching `User` (404 when absent), and inspect that user's recent `Activity` records. Prefer the user's fitness goal or, for a pattern based on recent activity, match the most frequent/relevant activity type to a workout focus. Add a human-readable `reason` containing the goal or recent activity and return one or more matching suggestions with the existing workout fields. If no focused match exists, return a deliberate fallback workout/result rather than fabricating a different user.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Failure meaning: Mongoose required/default validation, stable seed upserts, team membership reconciliation, or data preservation is incomplete.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Failure meaning: An `/api` route or service is missing contract behavior, accepts bad input, performs an invalid cast, or has incorrect activity, team, leaderboard, or workout output.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Failure meaning: A React route does not fetch the right API shape or does not render loading, empty, success, and accessible error states correctly.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Failure meaning: Backend TypeScript types or module compilation fail; resolve source errors before rerunning contract tests.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Failure meaning: Frontend TypeScript, React, or Vite compilation fails and may indicate an incorrect API or component type.

Recommended TDD loop:

1. Run the data contract first, then add/adjust Mongoose schemas and seed behavior until it passes.
2. Run the API contract next, using the data failures to isolate schema/seed issues before debugging service behavior.
3. Run the frontend contract, implementing only the component/API integration needed for the failing route or state.
4. Finish by running both build commands to catch type-checking and bundling problems not exercised by Vitest.
