# jonzhu.ca

My portfolio site: a small pixel town that follows your time of day (sunrise, day, sunset, night). Walk around with the arrow keys or WASD (or tap), and step into a building to visit a page.

| Building | Page |
| --- | --- |
| Library | About, as a shelf of jobs and degrees |
| Workshop | Projects |
| Music Hall | Music, games and hobbies |
| Post Office | Resume |

New to the code? [GUIDE.md](GUIDE.md) walks through running it locally, where everything lives and how to ship a change.

## Stack

React 19, TypeScript and Vite, deployed to GitHub Pages with GitHub Actions.

* **Clean URLs.** Each page builds to its own HTML file, which GitHub Pages serves without the extension (`/about`, `/projects`). Old `.html` links still work and get tidied in the address bar.
* **Prerendered.** After the client build, every page is rendered to static HTML with `react-dom/server` and hydrated in the browser. The content is readable without JavaScript.
* **Canvas town.** The town in `src/town/` is plain TypeScript: the map and pathfinding (`map.ts`, unit tested), drawing (`draw.ts`), and input plus movement (`engine.ts`). React only mounts it and owns the dialogue box.
* **Data driven content.** Projects, jobs, skills and resume entries live in `src/data/`, so adding a project is one object, not a block of HTML.
* **Link previews and analytics.** Every page has Open Graph and Twitter tags with a pixel town preview image (`public/og-image.png`). Page views are counted with GoatCounter, which uses no cookies, and only on the live domain.
* **Scenes.** Town colours come from `src/town/palette.ts`, set up for future time of day scenes.

* **Live Spotify stats.** The Music Hall shows what I'm playing and my top artists and tracks, from a tiny API in `api/` that holds the Spotify secret (see `api/README.md`). Without it the page shows a placeholder.

## Run it

```sh
npm install
npm run dev       # local dev server
npm test          # unit tests
npm run build     # type check, build and prerender into dist/
npm run preview   # serve dist/
```

`public/` holds files copied as is, including `CNAME` for the custom domain and `resume.pdf`.
