# CitRoha

Source for [www.citroha.com](https://www.citroha.com/), deployed on Vercel as `firstrodeo`.

The `main` branch contains the current website recovered from its previous CLI deployment, including the enquiry API and admin inbox.

## Project structure

- `public/`: website, admin interface, scripts, and project previews.
- `api/`: enquiry submission and admin session functions.
- `lib/`: validation, authentication, and private Blob storage helpers.
- `vercel.json`: production routing, headers, and output configuration.

## Deployment

Vercel should deploy this repository's `main` branch from the repository root. The project uses Node.js 24, no framework, and the `public` output directory; deployment configuration is declared in `vercel.json`.

Runtime secrets and enquiry data remain in the existing Vercel project and its private storage. Do not commit environment files, access credentials, or customer enquiry data.

## Enquiry tracking

The private inbox at `/admin` counts unique saved enquiry records. A validation or storage failure doesn't create a conversion. A retry with the same request ID and form details reuses the original record, including its original attribution.

The four marketing pages capture a first landing page and coarse source in session storage for the current tab. The API only accepts known page paths and source labels. Raw referrers, URL parameters and tracking IDs are never stored in attribution. New visits without a referrer can be direct or have an unavailable source. Existing enquiries have unknown attribution. This is a first-party count of enquiries, without visitor counts or a conversion-rate denominator.

The summary and its CSV cover loaded records only. Use **Load more enquiries** for older rows. The separate contact export includes personal information. Production checks using the reserved address `citroha-tracking-check@example.invalid` are saved with a test flag and excluded from tracking totals.

Run `npm test` to check attribution and validation. The original backend security test file wasn't present in the recovered repository.
