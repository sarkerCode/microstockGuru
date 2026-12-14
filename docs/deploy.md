# Deploying with the Vercel CLI

`.vercel/project.json` is machine-specific and gitignored; it is created once per
machine by `vercel link`. Never commit it.

## One-time setup (per machine)

```bash
npm i -g vercel        # or: pnpm add -g vercel
vercel login           # opens the browser, saves a token locally
vercel link            # choose the ruku scope and the microstock-guru project
```

`vercel link` writes `.vercel/project.json` with the project and org ids.

## Deploy

```bash
pnpm deploy           # production: vercel --prod
pnpm deploy:preview   # preview deployment
```

## Environment variables

The project's variables live in Vercel (Settings → Environment Variables). To
pull them into a local file:

```bash
vercel env pull .env.local
```

## Git integration

The GitHub repository is also connected in Vercel, so a push to the production
branch deploys automatically. The CLI is the fallback when the integration
does not fire.
