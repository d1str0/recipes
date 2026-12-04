# Recipes

A searchable recipe site built with Jekyll and hosted on GitHub Pages.

Live at **https://recipes.d1str0.com/**.

## Adding a recipe

1. Copy `_recipe-template.md` into `_recipes/` and give it a URL-friendly name, such as `_recipes/banana-bread.md`.
2. Fill in the front matter (title, description, category, tags) and write the ingredients and steps in Markdown.
3. Commit and push. GitHub Pages rebuilds the site in a minute or two.

The file name becomes the URL: `_recipes/banana-bread.md` → `/recipes/banana-bread/`.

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

### Recipes with versions (e.g. flavors)

When a recipe has a few versions that share most of the steps, list them in the front matter:

```yaml
variant_label: Flavor        # optional, defaults to "Version"
variants:
  - id: original
    name: Original
  - id: psl
    name: Pumpkin Spice Latte
    rating: 3                # optional: shown as ★★★ on the button
```

The first version listed is shown by default.

The recipe page then shows a selector. Write the shared steps normally, and tag anything that belongs to one version by starting it with `{: data-variant="id"}`:

```markdown
4. {: data-variant="original"} Spread the filling: sugar and cinnamon.
5. {: data-variant="psl"} Spread the filling: PSL spice mix.
```

Only the chosen version's lines show, and step numbers stay in order. A line can belong to several versions: `{: data-variant="original psl"}`. The tag also works on a paragraph or note: put it on its own line right after it. The choice is remembered and kept in the link (`?version=psl`), so you can share a specific version.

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
docker run --rm -it -p 4000:4000 -v "$PWD":/srv/jekyll jekyll/jekyll:4 jekyll serve
```

Then open http://localhost:4000/.
