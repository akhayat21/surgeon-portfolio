# Editing the website text

Everything a visitor reads on the site lives in this `content` folder as plain
text files (`.json` files). **You can change all the wording here without
touching any code.** Each file maps to one spot on the site, and the table below
is the legend.

## How it works (the 30-second version)

1. Open the file you want to change (see the legend below).
2. Edit the text **between the quote marks** `"..."`.
3. Save, then commit and push your change. The website rebuilds and goes live on
   its own a minute or two later.

> **Safety net:** if you make a typo that breaks a file (for example, a missing
> comma), the rebuild stops and the **current live site stays exactly as it is** —
> a broken edit never reaches visitors. Fix the typo, push again, and it goes live.

## A few simple rules

- **Only change the text inside `"quote marks"`.** Leave the words *before* the
  colon alone — e.g. in `"title": "Awards"`, change `Awards`, not `title`.
- **Keep the commas.** Items in a list are separated by commas. If you remove the
  last item, also remove the comma before it.
- **Lines that start with `_`** (like `_where` or `_note`) are **notes to you**.
  They don't appear on the site — they're just guidance. You can ignore them.
- **Numbers** (like a year or a citation count) are written **without** quote
  marks: `"year": 2024`. Text always has quote marks.
- **A web address must be complete**, e.g. `https://orcid.org/0000-0002-...`.

---

## The legend — which file controls what

| File | Where it shows on the site | What you can change |
|---|---|---|
| `site.json` | The whole site (nav bar, browser tab, footer) | Your name, the circle monogram, the browser-tab title, the search-engine description, the footer note |
| `home/hero.json` | The big landing screen (top of the homepage) | The opening line, your name (shown in 3 parts), the letters under it, the tagline, the two buttons, the "Scroll" label |
| `about/page.json` | The **About** page heading & its nav link | Show/hide the page, the nav label, the browser-tab title, the small label & big heading |
| `about/profile.json` | The **About** page body | Your biography paragraphs and the "Areas of focus" heading |
| `about/stats.json` | The four counters on **About** | Each number, the symbol after it (like `+`), and its caption |
| `about/specialties.json` | The "Areas of focus" chips on **About** | The list of focus areas (the little pills) |
| `research/page.json` | The **Research** page heading & its nav link | Show/hide the page, nav label, tab title, label, heading, intro line |
| `research/papers.json` | The publication cards on **Research** | The list of papers. The filter buttons are built automatically from the "topic" of each paper |
| `activities/page.json` | The **Activities** page heading & its nav link | Show/hide the page, nav label, tab title, label, heading, intro line |
| `activities/timeline.json` | The timeline on **Activities** | The list of talks/engagements |
| `awards/page.json` | The **Awards** page heading & its nav link | Show/hide the page, nav label, tab title, label, heading |
| `awards/awards.json` | The award cards on **Awards** | The list of honors |
| `contact/page.json` | The **Contact** page heading & its nav link | Show/hide the page, nav label, tab title, label, heading |
| `contact/contact.json` | The **Contact** page details | The email, the location line, and the row of social/profile links |

Every page's web address matches its folder name: `about/` → `/about`,
`research/` → `/research`, and so on. The homepage is `/`.

---

## Common how-tos

### Add or remove a paper, award, talk, etc.

These live in lists where each entry is a block wrapped in curly braces `{ ... }`.

- **To add one:** copy an existing block — from its opening `{` to its closing
  `}` — paste it right after another block, put a **comma** between the two
  blocks, then edit the text in your new block.
- **To remove one:** delete the whole block from `{` to `}`. If it was the last
  one in the list, also remove the comma at the end of the block before it.

*Example — two papers, with the comma that separates them:*

```
{
  "title": "First paper title",
  ...
},
{
  "title": "Second paper title",
  ...
}
```

### Hide a whole page (e.g. take Awards down for now)

Open that page's `page.json` (for example `awards/page.json`) and change:

```
"visible": true,
```

to:

```
"visible": false,
```

The page's link disappears from the nav bar, and its web address stops working
(visitors who try it are sent to the homepage). Change it back to `true` to bring
the page back. *(The homepage can't be hidden — it's the front door.)*

### Hide a single social link

In `contact/contact.json`, find the link and set its `url` to empty quote marks:

```
{ "label": "ORCID", "url": "" }
```

An empty `url` hides that one link. To show it, put the full web address back in.

### Change the name shown around the site

Your name appears in a few places, edited in different files:

- **Nav bar & footer:** `site.json` → `name`
- **The big homepage headline:** `home/hero.json` → `titleLead` (the small word
  on top, e.g. "Dr."), `titleName` (first name), `titleEmphasis` (last name,
  shown in green italics)
- **Browser-tab titles:** `site.json` → `tabTitle` (homepage) and each
  page's `page.json` → `tabTitle`

> The round monogram (the "EV" badge in the nav and the large letters on the
> About portrait) comes from `site.json` → `monogram`.
