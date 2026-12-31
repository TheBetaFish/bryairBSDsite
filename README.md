# bryairBSDsite

The website of [bryairBSD](https://github.com/TheBetaFish/bryairBSD), at
[bryairbsd.org](https://bryairbsd.org). Every push to `main` updates it.

## Writing a blog post

Go to **[bryairbsd.org/write](https://bryairbsd.org/write/)**, type a title, and carry on
from there. To change or delete a post later, open it in the `_posts` folder here and use
the pencil or the bin.

Posts are [Markdown](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax):

    Plain text is a paragraph. **This is bold**, and [this is a link](https://example.com).

    ## A heading

    - a list
    - of things

    ![What the picture shows](/images/picture.png)

To add a photo, drag it into the text while you are editing, or paste it. GitHub uploads it
and puts in the line for it. Or
[upload it to `images`](https://github.com/TheBetaFish/bryairBSDsite/upload/main/images) and
write the line yourself, as above. Photos from a phone can hold the place they were taken.

Without the page above: a post is a file named `_posts/2026-12-28-some-title.md` that starts
with this.

    ---
    title: "Some title"
    ---

## What is what

| File | What it is |
| --- | --- |
| `index.html` | The front page |
| `download/`, `desktop/`, `system/`, `progress/` | The other pages. The buttons at the top are in `_layouts/default.html` |
| `404.html` | What GitHub Pages shows for an address that has no page |
| `play/` | The page with the games. No button leads there |
| `games.js` | The two games, also the one on the 404 page |
| `fun.js` | The snow, the terminal and the robot that rolls by |
| `_posts/` | Blog posts |
| `blog/`, `write/` | The list of posts, and the page for starting one |
| `images/` | Screenshots, and pictures for posts |
| `_layouts/` | What is around every page and every post |
| `style.css` | The look, light and dark |
| `logo.png` | The logo, full size, with a transparent background |
| `logo.webp`, `mark.png` | The logo as the pages use it, large and small |
| `brush.png` | The brushed metal texture |
| `CNAME` | Connects the site to bryairbsd.org |

GitHub Pages puts the pages together with Jekyll. There is nothing to run yourself.

It is [0BSD](LICENSE).
