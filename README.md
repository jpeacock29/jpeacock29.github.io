# jacobpeacock.com

Jacob R. Peacock's personal website: papers, talks, writing, and an about page.
Built with [Astro](https://astro.build), hosted on GitHub Pages, edited through
[Pages CMS](https://app.pagescms.org).

## Editing the site (no code needed)

1. Go to <https://app.pagescms.org> and sign in with GitHub.
2. Open **jpeacock29/jpeacock29.github.io**.
3. Pick a section (Papers, Talks, Writing, About page, Site settings), edit, and press **Save**.

Saving commits the change to GitHub, and the live site updates a minute or two later.
PDFs and images are uploaded from the same screens.

**Writing from Substack** is copied in automatically, usually within an hour or two of a post
going out on <https://altaltperspective.substack.com>, full text included, by jobs on Jacob's Mac
(see "Substack copy" below). To change a copied post
on this site without Substack overwriting it, untick **Keep in sync with Substack**
on that post. To list a piece published somewhere else, add a Writing entry, fill in
**Original link**, and tick **Link out instead of copying the text here**.

## Substack copy

Substack refuses its feed to GitHub's servers (403 Forbidden), so posts reach the site from
Jacob's Mac, in two steps that each run every hour:

1. `substack-sync`, a separate script in `~/.local/bin` (documented in the Claude-IT wiki),
   archives each post from Substack into its own folder under
   `~/MEGA/Personal/Active/Projects/Alternative-Perspective/Published/`. That folder is the
   primary copy; supporting files for each post live alongside it.
2. `scripts/mac-publish-posts.sh` copies those posts into `src/content/writing/` with
   `scripts/import-posts.mjs`, commits only that folder, and pushes, which triggers a deploy.
   It stands aside when `main` has unpushed commits or the writing folder has uncommitted
   edits. Log: `~/Library/Logs/site-posts.log`.

Install or reinstall step 2's launch agent:

```sh
cp scripts/com.jacobpeacock.site-posts.plist ~/Library/LaunchAgents/
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.jacobpeacock.site-posts.plist
```

Run it now: `launchctl kickstart gui/$(id -u)/com.jacobpeacock.site-posts`.
Remove it: `launchctl bootout gui/$(id -u)/com.jacobpeacock.site-posts`, then delete the plist.

## Visitor counts

Visits are counted only on www.jacobpeacock.com (not local previews). To leave out your own
visits in a browser (phones included), open any page with `?notrack` on the end, e.g.
<https://www.jacobpeacock.com/?notrack>; `?track` turns counting back on. Both just set or clear
the `umami.disabled` flag in that browser, which a developer console can also do.

Sign up for the free Hobby plan at <https://cloud.umami.is>, add a website with the domain `jacobpeacock.com`, and copy its **Website ID**. Paste that under **Site settings → Analytics website ID** in the dashboard and save; counts start once the site rebuilds. Umami sets no cookies, so no cookie banner is needed. GitHub Pages itself does not count visitors.

## Where things live

| What | Where |
| --- | --- |
| Papers (one Markdown file each, abstract as the body) | `src/content/papers/` |
| Talks, panels and podcasts | `src/content/talks/` |
| Writing (Substack copies and outside pieces) | `src/content/writing/` |
| About page text | `src/content/pages/about.md` |
| Name, home page intro, email, CV, social links, press logos | `src/data/site.json` |
| Paper PDFs, slides, CV | `public/files/` |
| Images | `public/images/` |
| Page templates and styles | `src/pages/`, `src/components/`, `src/layouts/`, `src/styles/global.css` |
| Dashboard setup | `.pages.yml` |
| Build and deploy | `.github/workflows/deploy.yml` |
| Copying Substack posts in | `scripts/import-posts.mjs`, `scripts/mac-publish-posts.sh`, `scripts/com.jacobpeacock.site-posts.plist` |

The fields each section accepts are defined in `src/content.config.ts`; the build
fails with a clear message if an entry is missing something required.

## Working on the code

Requires Node 22.

```sh
npm install
npm run dev            # local preview at http://localhost:4321
npm run build          # production build into dist/
npm run import-posts   # copy posts in from the Alternative Perspective folder now
```

## Images and the build check

- Upload photos at any size. Each build makes WebP copies sized for the page (`/resized/…`), so a large
  upload doesn't slow the site. SVG logos are used as they are.
- The share card (`/images/share.jpg`, the picture shown when a link to the site is posted) is redrawn
  on every build from the home page portrait. Its name and headline are a fixed image,
  `src/assets/share/text.png`; changing that wording means making a new one.
- The build stops if any page links to a file on the site that doesn't exist (a deleted image or PDF),
  so a broken link never goes live: the old version stays up and the Actions tab says what is missing.
- This all runs in `integrations/site-images.mjs` and `photo()` in `src/lib/images.ts`.

## Search engines and Google Scholar

- `/sitemap.xml` lists every page and `/robots.txt` points to it; both are made at build time.
- Paper pages carry Google Scholar's `citation_*` tags, so Scholar can index self-hosted PDFs.
- The home, About, paper and post pages have structured data (schema.org JSON-LD, from
  `src/lib/schema.ts`). Every page has a description and share-card tags.
- Posts copied from Substack name the Substack post as the original (canonical link), so
  search engines send readers there; they are left out of the sitemap.
- `/llms.txt` is a plain-text summary of the site for AI tools.

Old Hugo addresses (`/publication/...`, `/talk/`, `/post/`) redirect to their new
pages; the list is in `astro.config.mjs`.

## Launch checklist (one time)

The new site is built on the `astro-site` branch. The old Hugo site keeps running
from `master` until these steps are done:

1. **DNS, at Squarespace** (Domains → jacobpeacock.com → DNS): replace the two old
   `A` records for `@` (192.30.252.153 and .154, retired by GitHub in 2018 and without
   HTTPS) with four `A` records for `@`: 185.199.108.153, 185.199.109.153,
   185.199.110.153 and 185.199.111.153. Leave the `www` CNAME to `jpeacock29.github.io`
   as it is. This can be done any time; the old site keeps working.
2. In the repository on GitHub: **Settings → Branches**, rename `master` to `hugo-archive`.
3. Rename `astro-site` to `main`, and make `main` the default branch.
4. **Settings → Pages → Build and deployment → Source**: choose **GitHub Actions**.
   Check that the custom domain still says `www.jacobpeacock.com` and **Enforce HTTPS** is on.
5. **Actions** tab → **Build and deploy** → **Run workflow**.
6. In Pages CMS, switch to the `main` branch.
7. In [Google Search Console](https://search.google.com/search-console), add the domain
   `jacobpeacock.com` (it asks for one more DNS record to prove ownership), then submit
   `https://www.jacobpeacock.com/sitemap.xml` under **Sitemaps**.
