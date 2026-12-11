# ClassPulse — Student Portfolio & Academic Progress Management System

> **Every Student. Every Milestone.**

ClassPulse digitizes the preparation, management, tracking, and reporting of class-wise individual student portfolios by Class Teachers, strictly complying with the prescribed ten-section school portfolio format.

## Key Features

- **Class-wise Portfolio Architecture**: Each student has one portfolio per academic session, maintained by their assigned Class Teacher (not subject-wise).
- **Strict 10-Section Official Portfolio**:
  1. Student’s Personal Information
  2. Academic Progress Record (English, Hindi, Mathematics, Science, S.St, Computer, G.K., Sanskrit, and graded Art)
  3. Monthly Progress Tracker (April–March, excluding June)
  4. Skill Development (6 skills × Excellent / Good / Needs Improvement)
  5. Behaviour & Personality Development (7 parameters rated 1–10)
  6. Student’s Strengths (3 points)
  7. Areas Requiring Improvement (3 points)
  8. Teacher’s Monthly Remarks
  9. Parent’s Feedback (teacher-transcribed with edit history)
  10. Overall Progress & Achievement (Beginning, Mid-Session, End of Session + blank signature lines)
- **Strict Reference-Format PDF Engine**: Generates A4 PDFs using `jsPDF` and `jsPDF-AutoTable` matching the school's official print format, plus blank portfolio templates, bulk ZIP exports (`JSZip`), and combined class PDFs.
- **Separate Analytics & Reports**: Individual student analytics, class-wise analytics, deterministic factual summaries (no paid AI APIs), and 6 report types.
- **Bulk Class Data Entry**: Fast keyboard-friendly bulk entry for marks, monthly progress, skills, and behaviour across 30–50 students.
- **Role-Based Security**: Administrator and Class Teacher roles protected by Supabase Authentication and Row Level Security (`supabase/migrations/001_initial_schema.sql`).

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Without Supabase credentials in `.env.local`, ClassPulse loads the 23 Class 8 student records transcribed from the supplied school sheets for **Sulochana Pathak**. Values absent or unclear in the sheets stay blank. Local data is stored in this browser. With Supabase configured, portfolios sync across authorized browsers.

## Supabase Setup

1. This repository already has the Supabase project URL and publishable key in `.env.local`.
2. Apply migrations `001` through `004` using the steps in [supabase/SETUP.md](supabase/SETUP.md).
3. Create a teacher login in Supabase Authentication and add its `profiles` row with the SQL in that setup guide.
4. On first login, the app seeds the 23 sheet-backed portfolios if the school has no portfolio records. Later edits save to Supabase.
5. Add `http://localhost:5173/**` and your deployed site URL to Supabase Auth redirect URLs.

## Testing & Verification

```bash
npm run lint
npm run build
npx vitest run
```

## Deployment (Cloudflare Pages Free Tier)

1. Connect your GitHub repository to Cloudflare Pages.
2. Build command: `npm run build`
3. Build output directory: `dist`
4. Add environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
5. `public/_redirects` (`/* /index.html 200`) handles SPA client-side routing automatically.

## Free-Tier Quotas & Backup Guidance

- **Supabase Free Tier**: 500 MB database, 50,000 MAUs, pauses after 7 days of inactivity (keep active via scheduled read or upgrade to Pro for production schools). Daily automated backups are not included on the Free tier—export regular `pg_dump` snapshots or CSV/PDF archives.
- **Cloudflare Pages Free Tier**: Unlimited bandwidth and 500 builds/month.
- **Zero Paid Backend/AI/PDF APIs**: All PDF generation, ZIP bundling, and factual summaries run locally in the authorized teacher's browser.
