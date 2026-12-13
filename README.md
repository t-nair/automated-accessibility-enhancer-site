# automated-accessibility-enhancer-site

Project site for
[automated-accessibility-enhancer](https://github.com/t-nair/automated-accessibility-enhancer),
an open-source tool that fixes reading order and adds missing alt text in PowerPoint
files. Built as part of the University of Washington Advancing Accessibility for
Engineering Education initiative.

No build step and no dependencies:

```
index.html     the main page
progress.html  the About page: how it is built, future plans, limitations
styles.css     all of the styling
script.js      the updates button, the tool slides, and the step-through example
serve.py       a local preview server
```

## Running it locally

```bash
python serve.py
```

That serves the folder at <http://127.0.0.1:8077> and does two things
`python -m http.server` cannot. It sends every file with `Cache-Control: no-store`, so a
reload always shows the edit you just made. And it answers `/app` with a redirect to the
deployed app, because on the real site that path is handled by the Cloudflare function in
`functions/`, which nothing local can run, so every "Try the tool" link would otherwise
404.

To exercise the function itself rather than redirect around it, use Cloudflare's own dev
server instead. It is slower to start and needs Node, but it is what the live site runs:

```bash
npx wrangler pages dev .
```

## Publishing

The site is static, so GitHub Pages can serve it as-is: Settings > Pages > Deploy
from a branch > `main` / root.

`functions/` holds one Cloudflare Pages Function that reverse-proxies `/app` to the Flask
app on AWS, so "Try the tool" stays on this domain. It sends `X-Forwarded-Prefix: /app`,
which the Flask app reads through `ProxyFix` so `url_for()` builds `/app/...` links. Both
halves are needed: without the header the proxied page loads unstyled with a dead nav and
upload form. `ORIGIN` is the app's ECS address, `terraform output website_url` in the
main repo; update it if that service is ever recreated.

## Adding an update

Updates are plain HTML in the `<ol id="feed">` list in `index.html`, newest first.
The first three are shown as cards, and the rest appear behind "View more updates".

To add one, copy an existing `<li class="feed-item">`, put it at the top of the list,
and change:

- the `<time datetime="YYYY-MM-DD">` attribute and its text
- the `<span class="tag">` label (Release, Fixes, Infrastructure, Talk, Upcoming, On a branch)
  — it is plain text in the card's band, not a pill
- the heading and paragraph

For an event that hasn't happened yet, use `class="feed-item is-upcoming"` and
`class="tag tag-upcoming"`. Once it's over, remove both.

## Updating the progress page

`progress.html` has no generated parts, so edit the HTML directly. The sections are the
build flowchart, future plans and current limitations. Change the "Last updated" date at
the top whenever you edit it.

The flowchart is an `<ol class="build-flow">`. Each `<li class="phase">` is one point in
the pipeline and holds a `<ul class="branches">` of the cards at that point, so a row with
several cards is a fork. Every connecting line is drawn in CSS and there is no markup for
it: one bar per gap, drawn by the row below it, and a short stub from each card up or down
to that bar. The bar is inset by half the width of a card in a row of three, which is the
widest row, so every stub lands on it whatever the two rows hold.

Under it, "Other tools used" is a `<dl class="tool-list">` for the things that are not one
step. Each entry is a `<div class="tool-row">` holding a `<dt>` for the category and a
`<dd>` with the tool in `<strong>` and one sentence in a `<span>`. Without JavaScript that
list is shown in full. With it, `script.js` turns it into one centred slide and a pair of
arrows: every row keeps its place in the same grid cell and is hidden with `visibility`,
so the box stays as tall as the longest entry and adding a row needs no other change.

## The example on the home page

The demo is its own section, `<section id="demo">`, so it gets the same full width rule
above it as every other section. Its heading is an `h2` and the labels inside the figure
are `h3`s to match. The figure holds two slides, before and after, and the report. That is what someone without JavaScript sees. With JavaScript, `script.js` hides
the after slide and the report, and adds a button that walks through the same change one
step at a time: step 1 moves the title to the front of the list, step 2 fills in the alt
text, and step 3 shows the report. The alt text it fills in is read out of the after
slide, so there is only one copy of it to keep up to date.

The report deliberately ends on a check the tool does not fix. Color contrast is a design
decision, so the tool flags it and leaves it to a person, which is the point the
limitations on the About page make too. To change the steps, edit the `steps` array in
`setUpExample`: each entry is a label for the button, a line of status text, and a
function that makes the change.

## Accessibility checklist for changes

- One `h1`, and headings in order
- Visible focus styles on everything interactive
- Text contrast of at least 4.5:1
- Don't use color as the only way to show something
- The page should still work with JavaScript turned off
