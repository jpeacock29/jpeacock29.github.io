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

**Writing from Substack** is copied in automatically every morning from
<https://altaltperspective.substack.com>, full text included. To change a copied post
on this site without Substack overwriting it, untick **Keep in sync with Substack**
on that post. To list a piece published somewhere else, add a Writing entry, fill in
**Original link**, and tick **Link out instead of copying the text here**.

## Visitor counts

Sign up for the free Hobby plan at <https://cloud.umami.is>, add a website with the domain `jacobpeacock.com`, and copy its **Website ID**. Paste that under **Site settings → Analytics website ID** in the dashboard and save; counts start once the site rebuilds. Umami sets no cookies, so no cookie banner is needed. GitHub Pages itself does not count visitors.

## Where things live

| What | Where |
| --- | --- |
| Papers (one Markdown file each, abstract as the body) | `src/content/papers/` |
| Talks, panels and podcasts | `src/content/talks/` |
| Writing (Substack copies and outside pieces) | `src/content/writing/` |
| About page text and photo | `src/content/pages/about.md` |
| Name, home page intro, email, CV, social links, press logos | `src/data/site.json` |
| Paper PDFs, slides, CV | `public/files/` |
| Images | `public/images/` |
| Page templates and styles | `src/pages/`, `src/components/`, `src/layouts/`, `src/styles/global.css` |
| Dashboard setup | `.pages.yml` |
| Build, deploy and daily Substack copy | `.github/workflows/deploy.yml`, `scripts/sync-substack.mjs` |

The fields each section accepts are defined in `src/content.config.ts`; the build
fails with a clear message if an entry is missing something required.

## Working on the code

Requires Node 22.

```sh
npm install
npm run dev            # local preview at http://localhost:4321
npm run build          # production build into dist/
npm run sync-substack  # copy Substack posts now
```

Old Hugo addresses (`/publication/...`, `/talk/`, `/post/`) redirect to their new
pages; the list is in `astro.config.mjs`.

## Launch checklist (one time)

The new site is built on the `astro-site` branch. The old Hugo site keeps running
from `master` until these steps are done:

1. In the repository on GitHub: **Settings → Branches**, rename `master` to `hugo-archive`.
2. Rename `astro-site` to `main`, and make `main` the default branch.
3. **Settings → Pages → Build and deployment → Source**: choose **GitHub Actions**.
   Check that the custom domain still says `jacobpeacock.com` and **Enforce HTTPS** is on.
4. **Actions** tab → **Build and deploy** → **Run workflow**.
5. In Pages CMS, make sure it is editing the `main` branch.
