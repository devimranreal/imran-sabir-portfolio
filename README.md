# Imran Sabir — Beyond Imagination

A mobile-first cinematic portfolio for Imran Sabir, an emerging AI web developer and content creator from Lahore, Pakistan. The site follows six worlds built around his own AI-assisted short films.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

```sh
npm run typecheck
npm run build
npm run preview
```

The static production site is in `dist/`. The build renders the page to HTML for search engines and checks each deployment file against Cloudflare Pages’ 25 MiB asset limit. React hydrates the HTML on the client. Three.js and GSAP are loaded separately, and videos load in response to viewport visibility or a play action.

## Edit the portfolio

- `src/config.ts` contains the biography, current study title, skills, tools, services, contact details, chapter descriptions, project records, theme colors and asset paths.
- Add any future project to `projects` with its real title, category, description and optional image or URL. The gallery shows a coming-soon message for categories without entries.
- `public/assets/videos/` and `public/assets/mobile/` contain the desktop and mobile H.264 MP4s. `public/assets/posters/` contains their JPG stills.
- `public/assets/images/` contains the profile WebP and JPG fallback made from the moonlight video. The photo shown in the chat did not arrive as a downloadable original. Replace both profile files and their dimensions and alt text if the original portrait becomes available.
- The developer preview is an illustrative interface. The six short films are personal projects. The inquiry form opens an encoded, prefilled WhatsApp link for the visitor to review and send.

The originals and preparation ZIPs are preserved in the working environment and excluded from Git. The optimized assets are included in the site and require no external media account.

## Deploy with Cloudflare Pages Free

1. Create a private GitHub repository named `imran-sabir-portfolio` and connect it to this project. Install or grant the Cloudflare Pages GitHub integration access to that repository.
2. In Cloudflare, create a **Pages** project from Git. Choose `main` as the production branch. Use `npm run build` as the build command and `dist` as the output directory. Set `NODE_VERSION` to `22` if the builder uses an older Node version.
3. The current production origin is configured in `src/config.ts`. When moving to a new host, set `SITE_URL` to the new HTTPS address and rebuild. The build writes canonical and absolute Open Graph URLs, sitemap and robots files.
4. If you prefer Direct Upload, build with the final address and upload the entire `dist/` directory to a Pages project.

The site requires no server, database, API keys or paid packages. The Git repository can remain private while the deployed website is public.

Cloudflare Pages limits are documented at https://developers.cloudflare.com/pages/platform/limits/.
