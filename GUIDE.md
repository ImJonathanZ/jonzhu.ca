# Working on the site yourself

A beginner friendly tour of this repo: how to run it on your own computer, where everything lives, how to change the common things, and how to ship a change. Read it top to bottom once, then come back to the parts you need.

## 1. One time setup (Windows)

Install these once:

1. **Node.js 24 LTS** from [nodejs.org](https://nodejs.org). It comes with `npm`, the tool that installs the site's libraries and runs its scripts. Check it worked by opening a new terminal and running `node --version` (it should print `v24` something).
2. **Git** from [git-scm.com](https://git-scm.com) and the **GitHub CLI** from [cli.github.com](https://cli.github.com). Run `gh auth login` once so `gh` can open pull requests as you.
3. **VS Code** from [code.visualstudio.com](https://code.visualstudio.com). Then open the folder `D:\Users\Jonathan\Documents\jonzhu.ca` with File, Open Folder.

## 2. Run the site locally

Open VS Code's terminal (View, Terminal) and run:

```sh
git checkout main
git pull          # get the latest changes from GitHub
npm ci            # install the exact library versions in package-lock.json
npm run dev       # start the local dev server
```

Open the link it prints (usually `http://localhost:5173`). Leave the terminal running. Every time you save a file, the page in your browser updates by itself. Press `Ctrl + C` in the terminal to stop the server.

You only need `npm ci` again when `package.json` or `package-lock.json` changed after a pull. If you're not sure, running it again is harmless.

Other useful commands:

| Command | What it does |
| --- | --- |
| `npm test` | Runs the unit tests (the town map and pathfinding) |
| `npm run typecheck` | Checks the TypeScript for type errors without building |
| `npm run build` | Builds the real site into `dist/`, the same way GitHub does before deploying |
| `npm run preview` | Serves `dist/` so you can check the built site |

If `npm run build` passes on your computer, it will almost always pass on GitHub too.

## 3. The big picture

The site is built with three tools:

* **React** lets you write pages as components: functions that return HTML like markup (called JSX) and can be reused.
* **TypeScript** is JavaScript with types. If you put a number where text belongs, VS Code underlines it in red before you even run anything.
* **Vite** is the dev server and build tool. It turns the `.tsx` files into plain HTML, CSS and JavaScript that browsers understand.

When you push to `main`, a GitHub Action (`.github/workflows/deploy.yml`) runs the tests, builds the site and publishes it to GitHub Pages at jonzhu.ca. You never upload files by hand.

## 4. Where everything lives

```
jonzhu.ca/
├── index.html, about.html, ...   One HTML shell per page: page title, link preview tags, fonts
├── public/                       Files copied to the site as is: resume.pdf, favicons, og-image.png, CNAME
├── scripts/prerender.mjs         Build step that turns each page into static HTML
├── vite.config.ts                Vite settings and the list of pages
└── src/
    ├── data/        The content. Most everyday edits happen here
    ├── pages/       One component per page (Home, About, Projects, Music, Resume, NotFound)
    ├── components/  Reusable building blocks (Layout, DialogueBox, ProjectCard, PixelArt, ...)
    ├── town/        The pixel town on the home page, drawn on a canvas
    ├── styles/      global.css: every style on the site
    ├── entries/     Tiny files that start each page in the browser
    ├── hooks/       Small reusable React helpers
    ├── mount.tsx    Attaches React to a page, plus analytics
    └── entry-server.tsx  Used by the build to prerender pages
```

How a page comes together, using About as the example:

1. `about.html` is the shell. It has `<div id="root">` and loads `src/entries/about.tsx`.
2. `src/entries/about.tsx` calls `mount(About)`.
3. `src/pages/About.tsx` is the page itself. It wraps everything in `<Layout>` (the top nav and footer from `src/components/Layout.tsx`) and fills the sections with data from `src/data/library.tsx`.
4. Styles come from class names like `className="book box"`, which are defined in `src/styles/global.css`.

### The town

The home page town is plain TypeScript, not React, so it can draw fast:

* `src/town/map.ts`: the areas of the map. Each area is a grid (30 by 18 tiles of 16 pixels) with its own buildings, landmarks, trees, lamps, signs and flowers. `town` has the four buildings; walk off its right edge along the main road and you reach `park`, the rec field with the gym, the dumpling place and the volleyball court (drawn in code in `src/town/court.ts`). The file also says where each thing sits, which tiles you can walk on, and pathfinding. Each building also has its colour, its picture and the line Jonathan says at its door. The canvas is drawn at twice that size (`S = 2`) so the pixel art keeps every pixel.
* `src/town/sprites/`: the pixel art PNGs: grass and path textures, the four buildings, the scenery round them (the outdoor class, hot dog cart, pond, fountain and so on), the gym, the dumpling place, the furniture round the volleyball court, the CN Tower, trees, lamps, the sign, and `me.png`, Jonathan's walk cycle (4 rows: down, left, right, up; 4 frames each).
* `src/town/draw.ts`: draws the grass, paths, buildings, stars, Jonathan and the music notes from his headphones.
* `src/town/fx.ts`: each building's hover animation: floating books, live screens, radio signal and music notes.
* `src/town/ambient.ts`: the scenery's animations: trees swaying, water, steam, the duck, the dog and so on. Set `animateScenery` to `false` in `config.ts` to stop them. Visitors who ask for reduced motion get the still picture.
* `src/town/config.ts`: switches you can flip by hand. Set `loopAnimations` to `true` to play every building's animation all the time, or `animateOnHover` to `false` to turn the hover animations off.
* `src/town/engine.ts`: the game loop, keyboard and tap input, and walking.
* `src/town/palette.ts`: the town's colours. One set each for sunrise, day, sunset and night. The daytime house art (`sprites/*-day.png`) is made from the night art by `scripts/make-day-sprites.py`. From December to February the town is snowed in (`?season=winter` or `?season=regular` to force it, or `season` in `config.ts`): the snowy pictures are `sprites/*-winter.png`, listed in `winterArt.ts`. The winter buildings are drawn art; the ground and small things are made by `scripts/make-winter-sprites.py` (run `make-day-sprites.py` after it).
* `src/components/TownCanvas.tsx` is the bridge that mounts the town inside the React home page.

`src/town/map.test.ts` has tests for the map. Run `npm test` after changing `map.ts`.

## 5. Where to change common things

| I want to change... | Edit this |
| --- | --- |
| Email, LinkedIn, GitHub links | `src/data/site.ts` (the `site` object) |
| Nav tabs and their order | `src/data/site.ts` (the `nav` list) |
| Jobs and degrees on the Library shelf | `src/data/library.tsx` (the `books` list) |
| Skills and off duty tiles | `src/data/library.tsx` (`skillScrolls`, `offDuty`) |
| Projects in the Workshop | `src/data/projects.ts` (the `projects` list) |
| Games and hobbies on the Music page | `src/data/music.tsx` |
| Resume page text | `src/data/resume.ts` |
| The resume PDF | Replace `public/resume.pdf` (keep the same name) |
| Intro text at the top of a page | That page in `src/pages/`, inside `<Scene>` |
| Site colours and fonts | Top of `src/styles/global.css` (the `--gold`, `--ink` and other variables) |
| Building colours, pictures, positions, door lines | `src/town/map.ts` (the `buildings` list, and the `town` and `park` areas) |
| Town sky, grass, trees, lights | `src/town/palette.ts` |
| Page titles and link preview text | The matching `.html` file at the top of the repo |
| Small pixel icons | `src/data/pixels.ts`, or the `icon` field on a project |

### Adding a project

Copy one of the objects in `src/data/projects.ts`, paste it where you want it on the shelf, and change the fields. TypeScript tells you if you miss a required one. The comments in the `Project` interface at the top explain each field. An `icon` is a list of rectangles `[x, y, width, height, colour]` on a 16 by 16 grid, so start by copying another project's icon and tweaking the numbers.

### Adding a new page

This takes a few small steps, which makes it a good exercise once you're comfortable:

1. Copy `about.html` to `newpage.html` and change its title, description and the script path at the bottom.
2. Copy `src/entries/about.tsx` to `src/entries/newpage.tsx` and point it at your new page.
3. Create `src/pages/NewPage.tsx`, starting from a simple existing page.
4. Add it to `pages` in `src/pages/index.ts`, to the `pages` list in `vite.config.ts`, and to `names` in `scripts/prerender.mjs`.
5. Add a nav tab in `src/data/site.ts` if you want one (and a new `PageId`).

## 6. Using your browser's Inspect tool

Right click anything on the page and choose Inspect (or press `F12`). You'll see the HTML and, on the right, the CSS rules that style it, with the file they came from. You can edit values live there to try ideas, like changing a colour, then copy what works into `src/styles/global.css`. Changes in Inspect disappear on refresh, so nothing breaks.

The Console tab shows JavaScript errors. If the page goes blank, look there first, and check the terminal running `npm run dev` too.

## 7. Shipping a change

Always start from an up to date `main`, and do your work on a branch:

```sh
git checkout main
git pull
git checkout -b my-change          # pick a short name for what you're doing
```

Make your edits, check them in the browser, then:

```sh
npm run build                      # make sure it builds
git add .
git commit -m "Describe what you changed"
git push -u origin my-change
gh pr create --fill                # opens a pull request on GitHub
```

GitHub runs the tests and a build on the pull request. When the check is green, open the PR on GitHub, choose **Squash and merge**, and the site deploys a minute or two later. After merging, go back with `git checkout main` and `git pull`.

If something goes wrong:

* `git status` shows what you've changed. It's safe to run any time.
* `git restore path/to/file` throws away your changes to one file.
* If a pull fails because you have local changes, commit them on a branch first, or run `git stash` to set them aside and `git stash pop` to bring them back.

## 8. Good first exercises

Try these in order. Each one teaches a new piece.

1. **Change some words.** Edit the intro paragraph in `src/pages/About.tsx` and watch it update. (JSX and hot reload)
2. **Change a colour.** Change `--gold` at the top of `src/styles/global.css`. See how many places use it. (CSS variables)
3. **Edit a project.** Change a project's `keeper` line in `src/data/projects.ts`, then click that project in the Workshop. (Data driven content)
4. **Add a fake project.** Copy a project object, give it a new `id` and title, and see it appear on the shelf. Delete it after. (Lists and `map`)
5. **Recolour a building.** Change the `wall2` colour of a building in `src/town/map.ts`. Notice the nav tab changes colour too, because `Layout.tsx` reads the same value. (Sharing data between files)
6. **Move a tree.** Change a pair of numbers in the `trees` of an area in `src/town/map.ts` (other scenery is in `decor`, just below it), then run `npm test`. (Canvas grid and tests)
7. **Ship one for real.** Make a small real improvement on a branch and take it all the way through a pull request and squash merge. (Git workflow)
8. **Bigger challenge.** Add a `day` palette in `src/town/palette.ts` and pick it based on the visitor's local time. The comment at the top of that file explains the plan.

## 9. Learning resources

* [MDN Web Docs](https://developer.mozilla.org/en-US/docs/Learn_web_development): the best reference for HTML, CSS and JavaScript.
* [react.dev/learn](https://react.dev/learn): the official React tutorial. "Describing the UI" covers everything the pages here use.
* [TypeScript for JavaScript programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html): a short intro to types.
* [Canvas tutorial on MDN](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial): for understanding `src/town/draw.ts`.
* [Vite guide](https://vite.dev/guide/): how the dev server and build work.
