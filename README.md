# Resort de Fiel website

The static website for **Resort de Fiel** (formerly Casa de Fiel), a beachfront resort in Brgy. Granada, Boljoon, Cebu.

- Live address: https://resortdefiel.github.io/
- Hosting: GitHub Pages (free), no build step. Every file in this folder is the website.
- Bookings go to Facebook Messenger: https://m.me/casadefielboljoonbh

## What's inside

| Path | What it is |
|---|---|
| `index.html` | Home page: hero, rates, stay planner, rooms, function hall, gallery preview, reviews, map, FAQ |
| `rooms/` | Rooms and rates, with photo carousels and the stay planner |
| `function-hall/` | Function hall page (event venue SEO) |
| `gallery/` | Filterable photo gallery with a full-screen viewer |
| `boljoon-travel-guide/` | Things to do near Boljoon and how to get there (brings in travel searches) |
| `404.html` | "Page not found" page |
| `sitemap.xml`, `robots.txt` | For Google Search Console |
| `llms.txt` | A plain summary for AI search tools |
| `assets/` | CSS, JavaScript, fonts and optimized WebP photos |

## Changing prices or text

Prices appear on several pages, in the structured data that Google reads, and in `assets/js/site.js` (the `OPTS` list in the stay planner). If a rate changes, search the whole folder for the old price (for example `2,500` and `2500`) and update every match.

## After every update

1. Upload or push the changed files to GitHub.
2. In Google Search Console, use **URL inspection**, then **Request indexing** for the pages you changed.
