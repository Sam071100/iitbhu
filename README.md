# Shubham Samrat’s portfolio

A static portfolio with a scrollable career timeline, project filters, role-specific PDF downloads and an engineering blog. It runs from the repository root or a GitHub Pages project path. The site uses local fonts, original pixel art and browser-generated sound effects. Sound starts off and animations respect the visitor’s reduced-motion setting.

## Preview

Open `index.html` in a browser or run `python3 -m http.server 8000 --bind 127.0.0.1` in this directory and visit [localhost](http://127.0.0.1:8000/). No package installation or build is needed.

## Publish a blog post

Add a new article in [blog.html](blog.html) immediately before the first `<article class="reader">`. Give it a unique lowercase ID with hyphens. Keep the class names below so the blog index can pick up the title, date and introduction.

```html
<article class="reader" id="your-post-slug" tabindex="-1">
  <a class="back" href="#posts">← All posts</a>
  <div class="blog-meta"><time datetime="YYYY-MM-DD">Month D, YYYY</time> · Topic</div>
  <h2>Your title</h2>
  <p class="intro">One paragraph that also appears in the post list.</p>
  <div class="post-body">
    <h3>A section heading</h3>
    <p>The rest of the story, including <code>inline code</code> and links.</p>
  </div>
</article>
```

Preview the post at `blog.html#your-post-slug`. Publish the changed file with the rest of the site. The blog lists articles in document order. See [the bootc article](blog.html#bootc) for an example.

## Update the portfolio

- Edit the timeline and project cards in [index.html](index.html). Each timeline entry uses a unique ID and a `data-scene` value matching a PNG in [img/world](img/world/). The level controls are generated from that list.
- The role picker in [js/site.js](js/site.js) maps each role to a PDF in [resumes](resumes/). Replace a PDF under its existing filename or update the corresponding entry. Published PDFs are publicly accessible to anyone with the URL.
- The Tokyo Platform, HFT and SRE PDFs are the supplied Japan editions. The Backend PDF is a separate, tailored edition.
- [style.css](style.css) controls layout and motion on both pages. DM Sans and Jersey 10 are distributed with their licenses in [fonts](fonts/).
