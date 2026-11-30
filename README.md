# EstherBI portfolio website

## Preview
Serve this folder with a local web server (for example `python -m http.server 8000`) and open `http://localhost:8000`. The homepage reads editable content from `content/site.json`.

## Content management
The old browser-localStorage editor has been retired. It could only save edits in one browser and could not publish them for visitors.

This version is prepared for Pages CMS. The `.pages.yml` file defines editable fields for the site introduction, contact links, profile photo, CV, about section, skills, experience, projects, screenshots and certificates. Once the repository is connected to Pages CMS at https://app.pagescms.org, content edits are committed to GitHub. GitHub Pages can publish the repository after each commit.

## Free publishing route
- Create a public GitHub repository for this website.
- Upload the **contents of this ZIP to the repository root** so `index.html` is at the top level.
- Enable GitHub Pages from the repository's main branch and root folder.
- Connect the repository to the free hosted Pages CMS app.
- Keep all repository content suitable for anyone to view. Do not store passwords, private documents or information that should not be public.

## Content notes
- POS terminal figures shown in the case study are from a synthetic dataset, not a real payment company's operational data.
- Transaction-value and revenue metrics are intentionally omitted until validated.
- The previous CV PDF was excluded because it needs to be checked against the latest CV before being made public. Add the current approved PDF through Website content in Pages CMS.
- Contact email and GitHub profile are blank until confirmed. LinkedIn is populated with the supplied profile URL.
- Certification cards remain empty until the actual certificate files are uploaded.
- The original visual design, styles, portrait and project layout are retained.
