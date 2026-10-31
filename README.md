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

The test directory was excluded from the previous Vercel deployment and could not be recovered. The existing `npm test` script refers to that missing test file; the production build does not run it. JavaScript syntax, the Vercel build, portfolio order and links, and unauthenticated API responses were checked during recovery.
