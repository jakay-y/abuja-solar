# Abuja Solar & Energy website

Homepage built with Next.js. It builds to plain files, so any static host can serve it.

- `npm install`, then `npm run dev` to work on it at http://localhost:3000
- `npm run build` writes the finished site to `out/`

Netlify reads `netlify.toml`: every push to `main` rebuilds the live site.
Company details are in `src/lib/site.ts`.
