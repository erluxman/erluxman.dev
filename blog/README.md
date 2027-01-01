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

- `cover:` the name of a drawing, or a picture in `media/` such as `photo.webp`. Without it, the post gets a rubber tile with a word from its title.
- `series:` posts with the same series share one row of keys on the front page.
- `draft: true` keeps the post off the site.

## The picture on top

Press **Picture on top** in the editor to see every drawing, then pick one and change its colors, icons, words and numbers. The picture changes as you type. **Edit drawing** opens the one the post already has.

The values go into the post's own top lines, and only the ones you changed, so two posts can use the same drawing with different values:

```
cover: bars
cover-title: Build time
cover-bars: Before; 80; coral | After; 30; mint
```

The drawings are `ai`, `notifier`, `habits`, `unbrick`, `journey`, `kotlin`, `awesome-flutter-tips`, `big-number`, `bars`, `versus`, `code`, `steps`, `checklist`, `phone`, `ring`, `chat` and `keys`. In a list, `;` stands between the values of one thing and `|` between things, so the editor leaves both out of your words.

### Links in a drawing

Every part has a **Link** box. Type a web address, or pick one of your posts, and that part lifts under the mouse, sinks when pressed and opens the link. A small arrow shows that it can be pressed. Leave the box empty and the part stays a picture.

**Save** also keeps `media/<address>-share.webp`, a picture of your drawing for the card that other sites show beside a link. Publish sends it with the post.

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

Links work in all of them. Select words and press **Link** in the editor (or Ctrl or Cmd with K), or write `[words](https://...)`. A step, card, quote, note or picture with exactly one link becomes one big button for it. With two or more links, each works on its own. A picture becomes a button as `[![what it shows](../media/picture.webp)](https://...)`.

Everything else in normal markdown works as you expect. HTML in a post is shown as text, not run.

## Files

- `engine/` turns markdown into the page. It needs nothing else and runs in the browser and in Node. Change a color in `rubber-md.css` and every post follows.
- `art/` holds the drawings. Each one in `drawings.js` is a list of fields, which the dialog shows, and a function that draws them from the parts in `kit.js`. `icons.js` holds the icons.
- `covers.json` names the finished pictures of the first seven drawings. They show until a value is changed.
- `pages.js` and `blog.css` draw the front page and what stands around a post.
- `motion.js` and `motion.css` make the cards slide in and move the buddy by the mouse. Its keys are A for the top, S for the bottom, D for hiring, and Esc to send it away.
- `build.mjs` writes the finished pages to `dist/blog`. `pnpm build` runs it, and stops if a post has no title or date, or a picture is missing.
- `editor/` is the writing desk. It never goes to the site.
- `pnpm test` checks all of it, with publishing tried on a made-up repository in a temporary folder.
