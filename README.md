# Alder & Hearth Woodworks — portfolio site

A plain HTML/CSS/JS static site. No build step — open `index.html` directly, or host the folder as-is.

## Structure

```
index.html          Home page / gallery (Work)
about.html           About page
contact.html         Commissions contact form
css/style.css        All styling
js/main.js            Gallery data, filtering, lightbox, mobile nav
images/gallery/       Portfolio photos (placeholder SVGs for now)
images/about/         Portrait photo
tools/                Local script to remove backgrounds from your photos
```

## Adding your own photos

1. Put raw photos of your furniture in a folder (background doesn't matter — a wall or floor is fine).
2. Run the background-removal tool: see [tools/README.md](tools/README.md). It outputs clean white-background JPGs.
3. Copy the processed JPGs into `images/gallery/`.
4. Edit the `PIECES` array at the top of `js/main.js` — one entry per piece, with name, category (`tables` / `seating` / `casework` / `small`), wood, dimensions, and the image filename. Set `wide: true` on a piece to make it span two grid columns.
5. Replace `images/about/portrait.jpg` with a real photo of yourself/the shop, and swap `images/gallery/hero.jpg` for a strong hero shot (a wide workshop or hero-piece photo works well — this one keeps its natural background, no white-bg needed).

## Editing text

All copy (bio, process steps, contact info, pricing) is plain text in the three `.html` files — no CMS, just edit and save.

## Contact form

The form in `contact.html` posts to Formspree. Before it works:

1. Create a free account at [formspree.io](https://formspree.io) and make a new form.
2. Replace `YOUR_FORM_ID` in the form's `action` attribute in `contact.html` with your real form ID.

Until you do that, the form will render but submissions won't go anywhere.

## Hosting

Any static host works — drag the whole folder onto [Netlify](https://app.netlify.com/drop), or connect the folder to [Vercel](https://vercel.com) or GitHub Pages. No build command needed; the publish directory is the project root.

## Customizing the look

Colors, fonts, and spacing are all defined as CSS variables at the top of `css/style.css` (`--walnut`, `--cream`, `--accent`, etc.) — change those to shift the whole palette without touching individual rules.
