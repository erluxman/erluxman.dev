# The blog

Every post is a plain markdown file in `posts/`. The engine gives it the rubber look, so a post holds only your words.

## Write a post

Open the form at `/blog/?blog=new`. `/blog/?blog=my-post` opens a post you already have. The same form runs in two places:

| | On your computer | On the live site |
| --- | --- | --- |
| Open | `node blog/editor/server.mjs`, then http://localhost:4321/blog/?blog=new | https://erluxman.dev/blog/?blog=new |
| **Save** keeps the post | as a file in `posts/` | in that browser |
| Sends with | the git sign-in the computer already has | your GitHub key, entered once |

1. Write on the left and see the finished post on the right. Drop or paste a picture to add it.
2. Press **Save** whenever you like. A new post is a draft, which the site leaves out.
3. Press **Open pull request**. It shows what will be sent, puts the post and its pictures on a branch of their own (`post/<address>`), and gives you the link. `main` isn't touched.
4. Merge the pull request on GitHub, and the post goes live. Send the post again before that, and the same pull request gets the new version.

On your computer, press **Get latest** after you merged, so the computer has the post too. If GitHub's own command line (`gh`) isn't there, the link opens GitHub's page with the pull request filled in, and you press Create there. Next to it, **Publish** still sends a post straight to `main`.

You can also skip the form: add a markdown file to `posts/`, its pictures to `media/`, and push.

To take a post down, add `draft: true` to its top lines, or delete its file, and push.

### Connect the live form, once per browser

Anyone can open the form, but nobody can send without a key that GitHub accepts. The form asks for it the first time you press **Open pull request**:

1. Follow its link to GitHub's page for a new key. The name, 90 days, and the two permissions (Contents and Pull requests, read and write) are filled in.
2. Under **Repository access**, pick **Only select repositories**, then `erluxman/erluxman.dev`.
3. Press **Generate token**, copy the key and paste it into the form. Enter it only at erluxman.dev.

The key goes from your browser straight to GitHub. It is never in this repository, in the built site or on a server. The browser forgets it when you close the tab, or keeps it if you tick **Keep it in this browser**. **Forget my key** removes it from the browser, and [GitHub's list of keys](https://github.com/settings/personal-access-tokens) can end it for good.

Why a key and not a GitHub sign-in button: a button needs a server that holds a secret, which is one more thing to set up and to guard. This key needs neither, works for one repository only, and runs out by itself. Treat it like a password all the same, because whoever has it could change this repository until it runs out. The form itself only makes `post/` branches and pull requests. It turns away the older kind of key that opens every repository, allows no scripts from other sites, and stays out of search results.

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

Press **Picture on top** in the form to see every drawing, then pick one and change its colors, icons, words and numbers. The picture changes as you type. **Edit drawing** opens the one the post already has.

The values go into the post's own top lines, and only the ones you changed, so two posts can use the same drawing with different values:

```
cover: bars
cover-title: Build time
cover-bars: Before; 80; coral | After; 30; mint
```

The drawings are `ai`, `notifier`, `habits`, `unbrick`, `journey`, `kotlin`, `awesome-flutter-tips`, `big-number`, `bars`, `versus`, `code`, `steps`, `checklist`, `phone`, `ring`, `chat` and `keys`. In a list, `;` stands between the values of one thing and `|` between things, so the editor leaves both out of your words.

### Links in a drawing

Every part has a **Link** box. Type a web address, or pick one of your posts, and that part lifts under the mouse, sinks when pressed and opens the link. A small arrow shows that it can be pressed. Leave the box empty and the part stays a picture.

**Save** also keeps `<address>-share.webp`, a picture of your drawing for the card that other sites show beside a link. It is sent with the post.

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

Links work in all of them. Select words and press **Link** in the form (or Ctrl or Cmd with K), or write `[words](https://...)`. A step, card, quote, note or picture with exactly one link becomes one big button for it. With two or more links, each works on its own. A picture becomes a button as `[![what it shows](../media/picture.webp)](https://...)`.

Everything else in normal markdown works as you expect. HTML in a post is shown as text, not run.

## Files

- `engine/` turns markdown into the page. It needs nothing else and runs in the browser and in Node. Change a color in `rubber-md.css` and every post follows.
- `art/` holds the drawings. Each one in `drawings.js` is a list of fields, which the dialog shows, and a function that draws them from the parts in `kit.js`. `icons.js` holds the icons.
- `covers.json` names the finished pictures of the first seven drawings. They show until a value is changed.
- `pages.js` and `blog.css` draw the front page and what stands around a post.
- `feel.css` holds how high the rubber stands and how much things move, one line each, for the home page, the projects, the blog and the form.
- `motion.js` and `motion.css` make the cards slide in and hold the robot. It stands in the empty margin right of the content and follows the height of the mouse, never the pointer itself. Where that margin is narrow it drops the words on its keys, and under 62 pixels it stays away. Its keys are A for the top, S for the bottom, D for hiring, and Esc to send it away.
- `check.js` says what a post needs before it can go out.
- `build.mjs` writes the blog and the form to `dist/blog`. `pnpm build` runs it, and stops if a post has no title or date, or a picture is missing.
- `editor/` is the form. `desk-github.js` sends from the live site, and `desk-local.js` with `server.mjs` does it on your computer. Those two and `pretend-github.js`, which the tests use, never go to the site.
- `pnpm test` checks all of it, with sending tried on a made-up repository and a made-up GitHub.
