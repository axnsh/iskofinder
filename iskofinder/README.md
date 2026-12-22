# IskoFinder
**Problem:** scholarship and entrance exam dates are scattered, so students miss deadlines.
**SDG 4 (Quality Education):** equal access to information about higher education.

Features: search, filters by type, level and course, deadline countdown, saved list, requirements checklist.
Stack: Next.js, TypeScript, Tailwind CSS, Supabase.

## Run
    npm install
    npm run dev

It works without keys using `src/data/seed.json`.

## Supabase
1. Create a project, open the SQL editor, run `supabase/setup.sql`.
2. Copy `.env.example` to `.env.local` and add the project URL and anon key.
3. Edit rows in the Table Editor. The site refreshes hourly.

## Deploy
Push to GitHub, import the repo in Vercel, add the two environment variables, deploy.
