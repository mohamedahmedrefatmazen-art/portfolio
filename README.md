# Mohamed Refaat, portfolio

My new portfolio, built with Angular, Three.js and Claude Code. Scrolling moves a camera around a 3D desk: photo, projects, experience, resume and contact. English and Arabic.

## Run it

```bash
npm install
npm start        # http://localhost:4200
npm test
npm run build    # output in dist/mohamed-portfolio/browser
```

## Change the content (no code)

Everything personal is in `public/content.json`. Put images and the PDF in `public/files`.

| Field | Example |
| --- | --- |
| `photo` | `"files/me.jpg"` |
| `resume` | `"files/cv.pdf"` (the download button appears once this is set) |
| `email`, `github`, `linkedin` | `"https://github.com/your-name"` |
| `projects[].image` | `"files/amon.png"`, shown on the 3D monitor |
| `projects[].link` | `"https://github.com/your-name/amon"` |

A new project does not need `screen`. Without an image, its name is shown on the monitor.
Fixed words such as headings and the introduction are in `src/app/core/ui-text.ts`.

## How it is organised

- `src/app/core`: content loading, language and text direction
- `src/app/components`: one component per section, plus `desk-view`, which connects Angular signals to the scene
- `src/app/scene`: Three.js only, with no Angular code
  - `desk-scene.ts`: renderer, light, camera and clicks
  - `desk-objects.ts`: the objects on the desk
  - `drawings.ts`: the monitor, resume and phone screens
  - `surfaces.ts`: wood, plaster and shadow textures

## Deploy

Vercel and Netlify: build command `npm run build`, output folder `dist/mohamed-portfolio/browser`.

GitHub Pages: `npx ng build --base-href /REPOSITORY-NAME/`, then publish the same output folder.
