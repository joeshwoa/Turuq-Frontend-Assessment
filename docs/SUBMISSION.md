# Submission checklist

## Deadline

The assessment email arrived **2026-07-15 05:00 UTC**. The brief gives 48
hours from receipt, so the deadline is:

> **2026-07-17 05:00 UTC** (≈ 2026-07-17 08:00 Cairo time, EEST/UTC+3 — double-check against your own clock/timezone before relying on this).

## What's done

- [x] App built, verified end-to-end in the browser (light + dark theme,
      Home / Products / Product detail, edit form, theme persistence).
- [x] `npm run lint`, `npx tsc --noEmit`, and `npm run build` all pass clean.
- [x] Documentation written (`README.md`, `docs/ARCHITECTURE.md`,
      `docs/NEXTJS_FOR_FLUTTER_DEVS.md`, this file).

## What's left (requires your go-ahead — nothing below happens automatically)

1. **Push to GitHub.** A local git repo was prepared with the remote set to
   the URL you provided:
   `https://github.com/joeshwoa/Turuq-Frontend-Assessment.git`

   ```bash
   git push -u origin main
   ```

2. **Confirm the repo is public.** GitHub repos default to whatever you
   chose when creating them — double-check on
   github.com/joeshwoa/Turuq-Frontend-Assessment → Settings → General →
   Danger Zone that visibility is **Public**, since the brief asks for a
   link Turuq's team can open without an invite.

3. **Review the Gmail draft.** A draft was created in your Gmail account
   (not sent) addressed to `turuq.hr@gmail.com`, cc `mariam.turuq@gmail.com`,
   subject exactly `Frontend Assessment`, with the repo link filled in.
   Open Gmail → Drafts, read it over, and send it yourself when you're
   happy with it.

4. **Double-check the subject line and CC** match the brief exactly before
   sending — both are easy to get subtly wrong (e.g. extra punctuation in
   the subject) and both were explicitly required.

## If you'd rather submit a ZIP instead of GitHub

```bash
cd "/Volumes/PortableSSD/Projects/Next/Frontend Assessment"
zip -r ../turuq-frontend-assessment.zip . -x "node_modules/*" ".next/*" ".git/*"
```

Upload the resulting zip to Google Drive, set link sharing to "Anyone with
the link," and use that link in the email instead of the GitHub URL.
