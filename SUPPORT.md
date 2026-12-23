# Contributor support

The Support button mounts only inside the contributor workspace after profile creation. Operations has a separate Tickets tab. The private preview still uses demo workspace profiles. The support endpoint uses the signed-in hosting account for access and ticket contact details. Keep the preview owner-only until real contributor authorization is available.

## Private preview build

Use Node 22.13+ and npm ci, npm run build, then node support/build.mjs. This compiles the static Next pages and the server endpoint into dist/server/index.js. Deploy as a Worker with D1 binding DB and the migration in support/0000_support.sql. The build uses esbuild from the locked dependency tree. Keep the hosting project ID in the deployment configuration. The runtime must supply trusted authenticated user ID and email headers. Never accept these from untrusted clients.

Set OPENAI_API_KEY as a server secret. OPENAI_MODEL optionally overrides gpt-4.1-mini. Without a key or during outages, the assistant uses FAQ matching and offers escalation. OpenAI receives the recent conversation and FAQ with store disabled. No chat transcript is saved to the ticket database. The user can edit or remove the last question before submitting a ticket. Tickets include the authenticated email, account ID, subject, details, time and reference. The owner email digest in support/server.ts gates the latest 200 tickets. No email notifications are configured.

## Other hosting

A standalone Next.js or Vercel deployment needs its own authenticated /api/support route and compatible database adapter. The Worker is the server used by this private preview. Do not expose it through an unauthenticated proxy. The original disabled account and business inquiry APIs remain separate.
