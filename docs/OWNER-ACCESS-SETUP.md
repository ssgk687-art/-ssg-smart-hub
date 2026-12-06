# Owner Control Center — deployment gate

The owner workspace lives at `/owner/`. It is a static, browser-side workspace and is **not secure by itself**.

## Mandatory before any public deployment

1. In Cloudflare Zero Trust, create an Access application for the exact hostname and path `/owner/*`.
2. Add an Allow policy for only the owner's verified email identity. Do not allow everyone, broad email domains, or public access.
3. Verify an unauthenticated/incognito request to `/owner/` is blocked and the owner can sign in successfully.
4. Confirm the Pages `_headers` file is deployed and responses for `/owner/` and `/assets/owner.js` include private/no-store cache headers.
5. Test on mobile and desktop. Never put API keys, passwords, bank details, or other secrets in this static page.

## Data limitations

- Finance entries, tasks and checklist ticks are stored in this browser's local storage only.
- They do not sync between devices, are not encrypted by this app, and are not automatically backed up.
- CSV and JSON export are provided for manual backups.
- The dashboard does not connect to AdSense, Cloudflare Analytics, Search Console, banks, or payment processors. Figures are manual records; never present them as live verified earnings.
- It is not a server-side admin panel, accounting product, or secure wallet.

## AdSense

Apply only after the public website, useful original content, navigation, contact details, privacy disclosures and policy pages are accurate and reviewed. Approval is determined by Google. Do not insert placeholder ad code or claim approval before Google grants it.
