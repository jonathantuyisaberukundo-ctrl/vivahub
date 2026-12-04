# VIVAHUB starter

A responsive Next.js starter for the VIVAHUB social, dating, entertainment and marketplace concept.

## Included
- Premium black-and-gold responsive landing page
- Kinyarwanda, English and French language selector
- Service cards for dating, videos and marketplace
- 18+ information modal (intentionally locked; it does NOT verify age)
- Free and Premium plan preview

## Important: this is a front-end prototype
This starter does not yet include real accounts, database storage, chat, uploads, payment processing, or age verification. The 18+ area is deliberately locked. Do not upload adult material or accept payments until the appropriate legal, consent, age-verification, moderation, hosting and payment-provider checks are completed.

## Run locally
Install Node.js 20.9 or newer, then:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy with GitHub + Vercel (phone-friendly)
1. Create a GitHub account if you do not have one.
2. Create a new repository named `vivahub`.
3. Upload the contents of this folder to the repository (not the ZIP file itself).
4. Sign in to Vercel using GitHub.
5. Choose **Add New → Project**, import `vivahub`, and keep the detected Next.js settings.
6. Select **Deploy**. Vercel will provide a temporary `*.vercel.app` address.
7. Test the site on your phone. Connect a domain later from Vercel project settings.

## Next development milestones
1. Supabase Auth + database: profiles, preferences, consent records, reports and moderation queue.
2. Dating matching and messaging with blocking/reporting and privacy controls.
3. Video storage using a provider whose terms explicitly permit the intended content.
4. Age assurance using a specialist provider before any adult-only section is enabled.
5. Payments through a provider that has explicitly approved the business model and content categories. Verify current merchant eligibility, fees, settlement and refund requirements before integration.
6. Admin dashboard, audit logs, content takedown process, backups and security testing.

## Security reminders
- Never expose a Supabase service-role key in browser code.
- Keep secrets in Vercel Environment Variables.
- Use database row-level security.
- Require documented consent and rights for every uploaded person's likeness/content.
- Provide clear reporting, takedown, blocking and appeal procedures.
- Get local legal advice for Rwanda and any countries where the service will operate.
