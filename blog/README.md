# The blog

Every post is a plain markdown file in `posts/`. The engine gives it the rubber look, so a post holds only your words.

## Write and publish

1. Run `pnpm write`. An editor opens at http://localhost:4321, on your computer only.
2. Write on the left and see the finished post on the right. Drop or paste a picture to add it.
3. Press **Save** to keep it on your computer. A new post is a draft, which the site leaves out.
4. Press **Publish**. It shows what will be sent, then commits the post with its pictures and pushes them to `main` with the git sign-in your computer already has. GitHub then builds the site and puts it on Cloudflare.

Only someone who can push to this repository can publish. No key or password is stored here.

You can also skip the editor: add a markdown file to `posts/`, its pictures to `media/`, and push.

To take a post down, add `draft: true` to its top lines, or delete its file, and push.

## A post's top lines

```
---
title: My post
date: 2027-01-02
description: One line under the title.
---
```

The name of the file is its address: `posts/my-post.md` opens at `/blog/my-post/`. Three more lines are there if you want them:

- `cover:` the name of a drawing in `covers.json`, or a picture in `media/` such as `photo.webp`. Without it, the post gets a rubber tile with a word from its title.
- `series:` posts with the same series share one row of keys on the front page.
- `draft: true` keeps the post off the site.

## What the markdown turns into

| You write | You get |
| --- | --- |
| 3 to 6 short numbered steps | colored step cards |
| longer numbered steps | orange number keys, with code or pictures inside a step |
| a list where every point opens in **bold** | white cards |
| `> a line` | a big orange quote |
| `> a line`, then `> — a name` | a speech card, and several in a row stand side by side |
| `> [!TIP]`, `[!NOTE]`, `[!WARNING]`, `[!CAUTION]`, `[!IMPORTANT]` | a colored note with an icon |
| three backticks and a language | dark rubber with colored code and a copy button |
| `![what it shows](../media/picture.webp)` | a framed picture, narrower if it is a phone screen |
| a line with only links | buttons |
| `## Tip 8 : Name`, `## Day 8 Name` or `## 8. Name` | a numbered key, with a row of keys at the top of the post |
| a table | a rubber table, or two cards if it has two columns of sentences |

Everything else in normal markdown works as you expect. HTML in a post is shown as text, not run.

## Files

- `engine/` turns markdown into the page. It needs nothing else and runs in the browser and in Node. Change a color in `rubber-md.css` and every post follows.
- `pages.js` and `blog.css` draw the front page and what stands around a post.
- `motion.js` and `motion.css` make the cards slide in and move the buddy by the mouse. Its keys are A for the top, S for the bottom, D for hiring, and Esc to send it away.
- `build.mjs` writes the finished pages to `dist/blog`. `pnpm build` runs it, and stops if a post has no title or date, or a picture is missing.
- `editor/` is the writing desk. It never goes to the site.
- `pnpm test` checks all of it, with publishing tried on a made-up repository in a temporary folder.
