# Sulaiman Portfolio

Hardware & Product Development Engineer portfolio.

## Current implementation

- React and Vite foundation
- Monochrome editorial design system
- Responsive homepage, work index, and hash-routed project detail pages
- Public GitHub repository discovery for `sulaiman-nsl-founder`
- Separated GitHub discovery and project normalization data layer
- `portfolio/hero.*` image preference with graceful fallback
- Featured projects on the homepage via the `portfolio-featured` GitHub topic or `<!-- portfolio: home -->` README marker
- Only repositories containing a `portfolio/` folder are displayed
- README-only projects are supported with `<!-- portfolio: true -->` and an embedded image
- Optional LinkedIn project links via repository homepage metadata
- Natural-aspect-ratio masonry gallery
- No private GitHub credentials required or exposed

## Run locally

```bash
npm install
npm run dev
```

## Portfolio-ready repository convention

Add a `portfolio/hero.jpg` file and additional gallery images under `portfolio/`. Projects with a `portfolio/` folder are listed on the all projects page. Add the `portfolio-featured` GitHub topic or `<!-- portfolio: home -->` to a README to also show the project on the homepage. Use the README to document the problem, requirements, architecture, hardware, firmware, debugging, testing, results, and lessons learned.

If creating a folder in GitHub is inconvenient, add this marker to the README instead:

```html
<!-- portfolio: true -->
```

Then insert an image in the README using GitHub's image upload control. The first embedded README image becomes the project hero image. Add `<!-- portfolio: home -->` as well if the project should appear on the homepage; otherwise, it appears only on the all projects page.

## Next implementation checkpoints

1. Add project-specific metadata for optional year, status, LinkedIn URL, and richer case-study sections.
2. Replace the placeholder email with the real public contact address.
3. Add production image optimization and deployment-specific caching/revalidation.
4. Add automated tests and accessibility/performance checks.
