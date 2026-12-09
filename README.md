# Blue Ridge Comedy

Static site for [blueridgecomedy.com](https://blueridgecomedy.com). Eleventy, deployed on Netlify from this GitHub repo.

The English Street club is closed. Blue Ridge Comedy still produces comedy shows in a space the client already has. This site also promotes comedy classes, the Blue Ridge Comedy Festival, Sudden Jest, area shows, and booking Shawn Carter.

## Netlify

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Publish directory | `_site` |
| Node | 22 (set in `netlify.toml`) |
| Production branch | `main` |

`netlify.toml` is the source of truth for the build and for 301 redirects from the old StandUpTix URLs. In the Netlify UI, set the primary domain to `blueridgecomedy.com` (www redirects to the apex).

After the site is linked, turn on **Forms → Enable form detection** and redeploy. The contact form (`contact`) and the footer list (`newsletter`) are plain HTML forms with `data-netlify="true"`. Class signup stays on the Venmo link. Improv stays on the Google interest form and the Square link. Booking Shawn goes to [shawncartercomedy.com/contact](https://shawncartercomedy.com/contact/).

## Edit upcoming events

Open `src/_data/events.yaml`. One block per event. Quoted dates (`"2027-01-06"`). A date before today in US Eastern time is omitted the next time the site builds. Push to `main` to publish. The file comments list every field.

## Local

```bash
npm install
npm start
```

`npm run build` writes `_site/`.

## Pages

- `/` Home
- `/classes/` Stand-up and improv
- `/festival/` Blue Ridge Comedy Festival
- `/sudden-jest/` Comedy game show
- `/events/` Upcoming events
- `/about/` About and contact
- `/book-shawn-carter/` Book Shawn Carter

Copy is taken from the live StandUpTix site and from shawncartercomedy.com. Yellow TODO notes mark facts that were not published (class meeting place, next festival dates, next Sudden Jest date, and whether the old phone and inbox are still active).
