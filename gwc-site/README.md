# GWC public site

Author: Rick Sebastian

A public website for GWC, built on the same pattern as a community guide site: a shared header and footer, a hero with a totals bar, featured stories, an explore grid, a where-we-work band, questions, and an email sign-up. Every number on the site comes from the GWC Community Assessment field app's data.

## Pages

| Page | What it shows |
|---|---|
| `index.html` | Home: totals, featured stories, explore grid, countries, how an assessment works, top 5 questions, sign-up |
| `findings.html` | Charts of what families reported, filtered by country or community, each with a table view. Can load a field app JSON export in the browser without uploading it |
| `communities.html` | Searchable list of communities with a short summary for each |
| `updates.html` | Field updates and stories, filtered by topic |
| `about.html` | Mission, the topics the assessment covers, privacy, all questions |
| `get-involved.html` | Volunteer, partner, and give, with a contact form and sign-up |

## What to edit

| File | Change |
|---|---|
| `data/config.js` | Organization name, mission, sign-up form URL, contact email, live or sample data, privacy threshold |
| `data/updates.js` | Stories. Newest first. `featured: true` puts a story on the home page |
| `data/faq.js` | Questions and answers. The first 5 show on the home page |
| `data/assessments.js` | Real results. Paste the field app's JSON export here, then set `data_source: 'live'` in `config.js` |

`data/sample-assessments.js` holds made-up households so the pages have something to show. A banner says "Sample data" on every page until live data is turned on.

## Privacy

The site publishes totals only. Names, phone numbers, emails, and GPS points from the export are never displayed. Communities with fewer households than `min_households_to_show` (default 5) count in totals but are not listed on their own. Drafts and interviews without consent are left out.

## Running it

Open `index.html` in a browser, or serve the folder from any static host such as GitHub Pages. No build step and no outside services. The Field app button links to `../gwc-community-assessment/`.
