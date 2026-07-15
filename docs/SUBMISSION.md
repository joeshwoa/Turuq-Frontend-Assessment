# Submission checklist

## Deadline

The assessment email arrived **2026-07-15 05:00 UTC**. The brief gives 48
hours from receipt, so the deadline is:

> **2026-07-17 05:00 UTC** (≈ 2026-07-17 08:00 Cairo time, EEST/UTC+3 — double-check against your own clock/timezone before relying on this).

## What's done

- [x] App built, verified end-to-end in the browser (light + dark theme,
      Home / Products / Product detail, edit form, theme persistence,
      pagination/filtering/sorting, variant combobox).
- [x] `npm run lint`, `npx tsc --noEmit`, and `npm run build` all pass clean.
- [x] Documentation written (`README.md`, `docs/ARCHITECTURE.md`,
      `docs/NEXTJS_FOR_FLUTTER_DEVS.md`, this file).
- [x] Pushed to GitHub: **https://github.com/joeshwoa/Turuq-Frontend-Assessment**
      (confirmed public).
- [x] Deployed to Vercel: **https://turuq-frontend-assessment.vercel.app**
      (confirmed working — Home, Products with filters/pagination, and a
      product detail edit all checked live in production, not just locally).

## What's left (requires your go-ahead — nothing below happens automatically)

1. **Review the Gmail draft.** A draft was created in your Gmail account
   (not sent) addressed to `turuq.hr@gmail.com`, cc `mariam.turuq@gmail.com`,
   subject exactly `Frontend Assessment`, with both the GitHub repo link and
   the live Vercel demo link. Open Gmail → Drafts, read it over, and send it
   yourself when you're happy with it.

   Note: there's no "edit an existing draft" tool available here, so if you
   see more than one "Frontend Assessment" draft in Gmail, that's an older
   version left over from before the Vercel link was added — delete the
   older one(s) and keep the most recent.

2. **Double-check the subject line and CC** match the brief exactly before
   sending — both are easy to get subtly wrong (e.g. extra punctuation in
   the subject) and both were explicitly required.

3. If you push any further local commits, redeploy to Vercel (or confirm it
   auto-redeploys on push, if it's connected to the GitHub repo) so the live
   link stays in sync with what's in the repo.

## If you'd rather submit a ZIP instead of GitHub

```bash
cd "/Volumes/PortableSSD/Projects/Next/Frontend Assessment"
zip -r ../turuq-frontend-assessment.zip . -x "node_modules/*" ".next/*" ".git/*"
```

Upload the resulting zip to Google Drive, set link sharing to "Anyone with
the link," and use that link in the email instead of the GitHub URL.
