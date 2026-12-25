# UtilBox

Free image, PDF, video, Bangla text, calculator and developer tools that run in the browser. The interface is in English and Bangla.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` then `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit tests for the calculation and conversion code |

## Settings

Copy `.env.example` to `.env.local`. Every value is optional, but set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_CONTACT_EMAIL` before going live. `NEXT_PUBLIC_` values are read at build time, so build again after changing them.

## Add a tool

1. Write the component in `src/components/tools/`.
2. Add a line to `src/config/tools.ts` with its category, id, icon, names and search words.
3. Map the id to the component in `src/components/tools/ToolRenderer.tsx`.
4. Add steps and questions in `src/config/tool-content.ts`.

The home page, category page, search, sitemap and footer pick it up from there.

## Ads

Set the AdSense values in `.env.local` to show ads and serve `/ads.txt`. Set the Google Ads values to count conversions from a campaign. Visitors in the EEA, UK and Switzerland must see a consent message: turn it on in AdSense under Privacy & messaging.
