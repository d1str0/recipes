# Recipes

A searchable recipe site built with Jekyll and hosted on GitHub Pages.

Live at **https://d1str0.github.io/recipes/** once Pages is turned on.

## Adding a recipe

1. Copy `_recipe-template.md` into `_recipes/` and give it a URL-friendly name, such as `_recipes/banana-bread.md`.
2. Fill in the front matter (title, description, category, tags) and write the ingredients and steps in Markdown.
3. Commit and push. GitHub Pages rebuilds the site in a minute or two.

The file name becomes the URL: `_recipes/banana-bread.md` → `/recipes/recipes/banana-bread/`.

### Front matter fields

| Field | Required | Notes |
|---|---|---|
| `title` | yes | |
| `description` | no | Shown on the card and under the title |
| `category` | no | Shown as a hashtag (e.g. `#dinner`) and becomes a filter chip on the home page |
| `tags` | no | List of keywords, shown as clickable hashtags |
| `image` | no | Path such as `/assets/images/foo.jpg`, or a full URL |
| `source` | no | Where the recipe came from (URL or text), shown as "Based on …" |
| `source_name` | no | Link text for a `source` URL |

## Features

- Instant search across titles, descriptions, hashtags, and ingredients. Click a hashtag to search for it. Press `/` to focus it, `Enter` to open the top result, `Esc` to clear.
- Category filter chips, with the search and filter kept in the URL so you can bookmark or share them.
- On a recipe page, tap ingredients and steps to check them off (remembered on that device).
- "Keep screen on" button while cooking, in browsers that support it.
- Clean print layout, and automatic dark mode.

## Turning on GitHub Pages

In the repository on GitHub: **Settings → Pages → Build and deployment**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, then save.

## Previewing locally

With Docker:

```bash
docker run --rm -it -p 4000:4000 -v "$PWD":/srv/jekyll jekyll/jekyll:4 jekyll serve --baseurl /recipes
```

Then open http://localhost:4000/recipes/.
