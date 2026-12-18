# Pratik Walunj — Developer Portfolio

Personal portfolio of **Pratik Walunj**, a Full-Stack MERN Developer based in Pune, India. It covers his production work, experience, skills, GitHub activity and freelance services, and includes a contact form.

**Live site:** https://portfolio-website-five-sage-22.vercel.app/

![Portfolio preview](images/og-image.png)

---

## Highlights

- **Selected work:** six production projects (Nepal Tours and Travels, Travels CRM – MyTripSafar, RWAKKA, Wedding Car Rental, Arthviva, Car Service Gurgaon), each with a screenshot, tech stack, key features, live link and source link. Two include expandable case studies.
- **Live GitHub data:** repository count, total stars, language breakdown, a 12-month contribution graph and featured repositories. The data comes from GitHub's public API, is cached in the browser for 6 hours, and the section degrades gracefully if the API is unavailable.
- **Working contact form:** submits through [Web3Forms](https://web3forms.com), with validation, loading, success and error states, and a honeypot spam field.
- **Interactive design:** dark theme with gradient accents, staggered hero text, a typewriter role line, a rotating gradient portrait ring, a scrolling tech marquee, a cursor-follow glow, spotlight cards, 3D-tilting project previews and a timeline that fills as you scroll.
- **Responsive:** tested at 375, 390, 768, 1366, 1440 and 1920 px, with no horizontal scrolling on mobile.
- **Accessible:** semantic HTML, skip link, visible focus states, keyboard-friendly mobile menu, and support for the `prefers-reduced-motion` setting.
- **SEO:** meta description, canonical URL, Open Graph and Twitter cards, JSON-LD structured data, sitemap, `robots.txt` and a custom 404 page.
- **Fast:** plain HTML, CSS and JS with no frameworks or build step. Images are responsive WebP, lazy-loaded, and the icons are an inline SVG sprite.

## Tech stack

| Area | Used |
|------|------|
| Markup | HTML5 (semantic) |
| Styling | CSS3: custom properties, Grid, Flexbox, `@property` animations |
| Scripting | Vanilla JavaScript (ES6+), IntersectionObserver |
| Icons | [Simple Icons](https://simpleicons.org) (tech logos) and [Lucide](https://lucide.dev) (UI icons), inlined as an SVG sprite |
| Fonts | Geist, Geist Mono, Instrument Serif (Google Fonts) |
| Forms | Web3Forms |
| Data | GitHub REST API, [github-contributions-api](https://github.com/grubersjoe/github-contributions-api) |
| Hosting | Vercel |

## Project structure

```
portfolio-website-main/
├── index.html            # All page content and sections
├── 404.html              # Custom "page not found" page
├── css/
│   └── styles.css        # Design tokens, layout, components, effects
├── js/
│   └── main.js           # Navigation, animations, GitHub data, contact form
├── images/
│   ├── projects/         # Project screenshots (WebP, 640px and 1200px)
│   ├── pratik-walunj-*.webp
│   └── og-image.png      # Social sharing preview
├── assets/
│   └── Pratik_Resume.pdf # Downloadable resume
├── favicon.svg, favicon-32.png, apple-touch-icon.png, icon-512.png
├── site.webmanifest
├── robots.txt
├── sitemap.xml
└── vercel.json           # Caching and security headers
```

## Run locally

There's nothing to install or build. Serve the folder with any static server.

**Python**

```bash
cd portfolio-website-main
python -m http.server 5500
```

Then open http://localhost:5500.

**Node.js**

```bash
npx serve .
```

**VS Code:** install the *Live Server* extension, right-click `index.html` and choose **Open with Live Server**.

> Opening `index.html` directly (`file://`) mostly works, but root-relative paths such as the favicon won't load. Use a local server.

## Deploy

The site is hosted on **Vercel**:

1. Push the project to GitHub.
2. In Vercel, import the repository. No framework preset or build command is needed.
3. Each push to the main branch redeploys the site automatically.

Vercel serves `404.html` for unknown URLs and applies the headers in `vercel.json`.

## Customising

| What | Where |
|------|-------|
| Text, sections, projects, experience | `index.html` |
| Colours and gradient | `:root` variables at the top of `css/styles.css` |
| Visual effects | "Eye-catching layer" block at the end of `css/styles.css` and `js/main.js` |
| Typewriter phrases | `data-words` attribute on `.rotator` in `index.html` |
| GitHub username | `GH_USER` in `js/main.js` |
| Contact form key | `access_key` hidden input in `index.html` |
| Resume | Replace `assets/Pratik_Resume.pdf` (keep the same name) |
| Site URL (SEO) | Canonical, Open Graph and JSON-LD URLs in `index.html`, plus `sitemap.xml` and `robots.txt` |

**Adding a project:** copy one `<article class="project">` block in `index.html`, update its text and links, and add two screenshots to `images/projects/` (`name-640.webp` and `name-1200.webp`, 16:10 ratio).

### About the Web3Forms key

Web3Forms access keys are public by design: a key can only deliver mail to the inbox it was created for. To stop other sites using it, restrict the key to your domain in the Web3Forms dashboard.

## Contact

- **Email:** pratikwalunj487@gmail.com
- **LinkedIn:** [linkedin.com/in/pratik-walunj-1b3127306](https://www.linkedin.com/in/pratik-walunj-1b3127306/)
- **GitHub:** [github.com/pratik-walunj](https://github.com/pratik-walunj)

Open to full-time developer roles and freelance projects.

---

© Pratik Walunj. Project screenshots belong to their respective clients and websites.
