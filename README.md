# DMP Bridge

Review a Data Management Plan (DMP) extracted from a PDF, fix its structure and metadata, and export
it as JSON. Built with [Nuxt](https://nuxt.com) and [Nuxt UI](https://ui.nuxt.com).

## Quick start

You need Node 22 and pnpm 12 (versions are pinned in `mise.toml` and `package.json`).

```bash
pnpm install
pnpm dev           # http://localhost:3000
```

## How it works

The start page (`/`) says what DMP Bridge is, and its Get started button opens the first of the
four steps, one page each:

1. `/import`: upload a PDF. It goes to the [DMP Bridge API](https://github.com/fairdataihub/dmpbridge),
   and the page shows its progress until the plan is extracted. The NIH and NSF samples in
   `public/samples/import/` are already extracted and open at once.
2. `/import/structure`: review the title, sections, questions and answers.
3. `/import/metadata`: review the metadata (RDA): the plan, contact, contributors, project and funding,
   and research outputs (`dataset` in the JSON). `/preview/a` and `/preview/b` show two versions of this step on its own with made-up data.
4. `/import/export`: copy or download the full DMP as JSON.

The plan is saved as a draft in the browser while you edit, so a refresh keeps your work.

## Extraction

The browser sends the PDF to this app's own server (`server/api/jobs/`), which passes it on to the
DMP Bridge API and passes the answers back. To try it on your computer, run the API first: in the
dmpbridge repository, with Ollama running, `docker compose up -d --build` (it listens on port 8000).

Settings, as environment variables:

| Variable                      | What it is                                                       | Default                         |
| ----------------------------- | ---------------------------------------------------------------- | ------------------------------- |
| `NUXT_DMPBRIDGE_API`          | Where this app's server finds the DMP Bridge API                 | `http://localhost:8000`         |
| `NUXT_PUBLIC_EXTRACTION_SITE` | Where the browser sends PDFs: a site that runs this app's server | `https://dmpbridge.dmpchef.org` |
| `NUXT_CORS_ORIGINS`           | Other sites whose pages may send PDFs here, comma-separated      | none                            |

With two copies of the app, as DMP Chef does: the copy next to the API sets `NUXT_DMPBRIDGE_API` and
`NUXT_CORS_ORIGINS` (the Vercel site's address), and every other copy sends PDFs to it by default, so
PDFs don't pass through Vercel. To work against an API on your own machine, put
`NUXT_PUBLIC_EXTRACTION_SITE=` (empty) in `.env`.

## Deploy

There are two copies of the app, as for DMP Chef:

- **Vercel** deploys `main` on its own. It sends PDFs to the second copy, so it needs no settings.
- **The gateway VM** (next to the DMP Chef site, on Tailscale) runs the second copy, which passes PDFs
  on to the API. [`.github/workflows/deploy-server.yml`](.github/workflows/deploy-server.yml)
  deploys it with Kamal ([`config/deploy.yml`](config/deploy.yml)) on a push to `main` or by hand
  from the Actions tab. The secrets it needs are listed at the top of the workflow.

`GET /up` answers `{"status":"ok"}` once the app runs; Kamal waits for it before switching over.

## Project layout

```text
app/
  pages/index.vue                the start page
  pages/import/                  the four steps
  components/import/             the components of each step
  composables/useDmpImport.ts    the store: plan, undo, draft
  utils/dmpNarrative.ts          narrative JSON in and out
  utils/dmpMetadata.ts           metadata fields
  utils/dmpExtraction.ts         upload a PDF and wait for its extraction
server/api/jobs/                 passes uploads and status checks on to the DMP Bridge API
shared/types/dmpImport.ts        types
public/samples/import/           sample extraction JSON
```

## Checks

```bash
pnpm lint
pnpm build
```
