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
5. Add its search title, description and "About this tool" text in `src/config/tool-seo.ts`. A unit test fails if this is missing.

For form controls use `src/components/tools/form.tsx` and `date-picker.tsx`, which are built on shadcn/ui. For numbers use `NumberInput` from `digit-input.tsx`, not `type="number"`: it shows Bangla digits in Bangla and always gives the tool 0-9.

All Bangla digits use Anek Bangla through `src/fonts/anek-bangla-digits.woff2` (SIL Open Font License).

The home page, category page, search, sitemap and footer pick it up from there.

## Ads

Set the AdSense values in `.env.local` to show ads and serve `/ads.txt`. Set the Google Ads values to count conversions from a campaign. Visitors in the EEA, UK and Switzerland must see a consent message: turn it on in AdSense under Privacy & messaging.

## Home page photos

The files in `public/home/` are from Unsplash (free license): the pineapple is by Pineapples (`t-W4_309hi8`) and the fjord by Alexey Topolyanskiy (`-oWyJoSqBRM`). The cut-out was made with this site's Background Remover and the sizes shown on the fjord come from its Image Compressor. If you change a photo, update its numbers in `src/components/home/DemoStage.tsx`.

## Languages and search

Every page exists twice: English at `/...` (`src/app/(en)`) and Bangla at `/bn/...` (`src/app/bn`). Both use the shared pages in `src/components/pages/routes.tsx`. Link with `Link` from `src/components/shared/LocaleLink.tsx`, so visitors stay in their language.

A new tool needs a search title and description in `src/config/tool-seo.ts` and `tool-seo-bn.ts`, and its Banglish names in `tool-aka.ts`. `npm test` fails if one is missing.

## Deploy

The site runs on Render (service `tool`) at https://tools.aialap.com. Every push to `main` deploys it. `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_CONTACT_EMAIL` are set in the service's Environment tab; deploy again after changing them.
