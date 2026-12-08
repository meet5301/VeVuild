# VeVuild Technologies Website — Founder TODO & Placeholders

All items below are marked with `[PLACEHOLDER: ...]` in the codebase so no unconfirmed company details, fake metrics, or invented claims were published.

## 1. Brand & Assets
- **Official Logo File** (`*.html` header `<a class="brand">`): Replace the temporary inline orange V SVG + text wordmark with the final VeVuild Technologies logo file.
- **Hero 3D Point Cloud** (`hero.js` line 12): Currently renders the template's ray-marched point cloud as an abstract tech visual. Replace `scan()` geometry with the VeVuild V + arrow logo point cloud when ready.

## 2. Domain & SEO
- **Production Domain** (`sitemap.xml`, `robots.txt`): Replace `https://[PLACEHOLDER-DOMAIN]/` with the live VeVuild domain.

## 3. Contact & Social Details (All Footers + `contact.html`)
- `[PLACEHOLDER: official email]` / `[PLACEHOLDER-EMAIL]`
- `[PLACEHOLDER: business enquiries email]` / `[PLACEHOLDER-BUSINESS-EMAIL]`
- `[PLACEHOLDER: office address / phone]`
- `[PLACEHOLDER: LinkedIn URL]` / `[PLACEHOLDER-LINKEDIN]`
- `[PLACEHOLDER: X / GitHub URL]` / `[PLACEHOLDER-X-GITHUB]`

## 4. Products & Solutions (`index.html`, `products.html`)
- Confirm final product names, descriptions, and 3 key features for Solutions 01–03 (`[PLACEHOLDER: Product Name 01..03]`).
- Confirm whether dedicated product detail pages are required.

## 5. Industries (`index.html`, `industries.html`)
- Confirm the final list of priority industries (currently placeholders: Healthcare, Finance, Retail, Education, Manufacturing, Logistics) and approve sector descriptions.

## 6. Careers (`site.js` -> `CAREER_ROLES`)
- Finalize open role titles, locations, experience levels, and required tech stacks for Full-Time and Internship tracks.

## 7. Blog / Insights (`site.js` -> `INSIGHT_ARTICLES`)
- Supply and approve articles to replace the 3 `[Draft]` placeholder entries (`draft-ai-automation-readiness`, `draft-custom-software-vs-off-the-shelf`, `draft-vevuild-company-update`).

## 8. Legal Pages (`privacy.html`, `terms.html`)
- Supply `[PLACEHOLDER: date]` (Last updated date).
- Supply legal wording reviewed by a qualified person to replace `[PLACEHOLDER: legal wording to be supplied by the Founder and reviewed by a qualified person]`.

## 9. Form Backend Integration (`site.js`)
- Set `FORM_ENDPOINT` in `site.js` (line 6) to a Formspree / serverless API endpoint so the Contact (`#contact-form`) and Careers (`#career-form`) forms deliver real submissions and handle CV file uploads.
