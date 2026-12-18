---
title: "Personal Portfolio - zer0arc4.github.oi"
date: 2026-12-16T21:20:37+05:30
description: "Personal cybersecurity portfolio featuring penetration testing writeups, security projects, and technical knowledge resources."
summary: "A dark, interactive cybersecurity portfolio built with Hugo Extended and the custom cyber-ember theme, showcasing CTF writeups, security projects, technical notes, and development activities."
featured: true
featured_image: "/images/projects/zer0arc4-portfolio.png"
technologies:
  - "Hugo Extended"
  - "Tailwind CSS"
  - "PostCSS"
  - "JavaScript"
  - "Pagefind"
  - "Mermaid"
  - "GitHub Actions"
  - "GitHub Pages"
github: "https://github.com/zer0arc4/zer0arc4.github.io"
status: "completed"
features:
  - "Interactive terminal with commands, autocomplete, and command history"
  - "Cybersecurity writeup archive with platform filters and pagination"
  - "Security projects showcase with technology stacks and repository links"
  - "Technical notes and knowledge base"
  - "Static client-side search powered by Pagefind"
  - "Terminal-styled code blocks with syntax highlighting and copy functionality"
  - "Interactive table of contents and reading progress indicator"
  - "Mermaid diagrams and responsive Markdown rendering"
  - "Automatically updated activity timeline and portfolio statistics"
  - "Giscus-powered comments and Plausible analytics"
  - "Responsive dark geometric design with custom cyber-ember theme"
  - "Automated deployment through GitHub Actions"
skills_demonstrated: ["Static Site Development", "Hugo", "Tailwind CSS", "JavaScript", "Frontend Development", "Responsive Web Design", "Markdown and YAML", "Git and GitHub", "CI/CD", "Website Deployment", "Technical Documentation", "Search Integration"]
tags: ["portfolio", "cybersecurity", "hugo", "tailwind-css", "javascript", "web-development", "penetration-testing", "ctf-writeups", "github-pages"]
categories: ["projects"]
---



# Personal Portfolio - zer0arc4.github.oi

Personal cybersecurity portfolio, offensive security writeup archive, project showcase, and technical knowledge base for **zer0arc4**, built with Hugo Extended and the custom **cyber-ember** theme.

**Live Site:** [https://zer0arc4.github.io/](https://zer0arc4.github.io/)

---

## Overview

This repository powers a dark, geometric static website focused on penetration testing, CTF writeups, security engineering projects, and technical study notes. Content is authored in Markdown and YAML, styled with a Tailwind CSS and PostCSS design system (`Space Grotesk`, `Inter`, and `JetBrains Mono`), indexed statically with Pagefind, and deployed to GitHub Pages via GitHub Actions.

---

## Architecture & Tech Stack

| Layer | Implementation |
| --- | --- |
| **Static Site Generator** | [Hugo Extended](https://gohugo.io/) (`v0.162.1` in CI) |
| **Theme** | Custom `cyber-ember` theme (`themes/cyber-ember/`) |
| **Styling** | [Tailwind CSS v3](https://tailwindcss.com/) (`^3.4.17`), `@tailwindcss/typography`, PostCSS, Autoprefixer, and Chroma syntax CSS |
| **Typography** | `Space Grotesk` (headings), `Inter` (body text), `JetBrains Mono` (code, terminal, tables, telemetry) |
| **Search** | [Pagefind](https://pagefind.app/) static client-side search (`Ctrl+K` / `/`) |
| **Interactive JS** | Vanilla ES modules bundled via Hugo Pipes (`nav.js`, `toc.js`, `copy.js`, `contact.js`, `search.js`, `terminal.js`) |
| **Diagrams** | [Mermaid v10](https://mermaid.js.org/) (loaded conditionally on pages containing Mermaid blocks) |
| **Comments & Analytics** | [Giscus](https://giscus.app/) (GitHub Discussions) and [Plausible](https://plausible.io/) (production builds) |
| **Contact Relay** | FormSubmit AJAX endpoint with validation, honeypot, and `mailto:` fallback |
| **Deployment** | GitHub Actions workflow deploying `public/` to GitHub Pages |

---

## Key Features

### Interactive Portfolio Terminal
- Hero terminal (`00 // Interactive Shell`) built from `data/terminal.yaml` and `assets/js/terminal.js`.
- Supports `help`, `whoami`, `skills`, `projects`, `contact`, `ls`, `pwd`, and `clear`, along with quick-command chips, `Tab` autocomplete, and `ArrowUp`/`ArrowDown` command history.

### Custom Markdown Rendering Pipeline
- **Terminal-Styled Fenced Code Blocks**: Rendered via `_default/_markup/render-codeblock.html` with `zer0arc4 -- Terminal v2.0` headers, Chroma syntax highlighting preserving internal language detection (`bash`, `python`, `json`, `php`, `sql`, `http`, and more), and an icon-only clipboard copy button with `Copied` / `Failed` states (`assets/js/copy.js`).
- **Heading Anchors & Scroll-Tracked TOC**: `_default/_markup/render-heading.html` attaches hover/focus `#` section links while preserving Goldmark IDs for `toc.html`, `toc-mobile.html`, and `assets/js/toc.js` (sticky sidebar, reading progress bar, section counter, and mobile `<details>` drawer).
- **Responsive Tables & Framed Media**: `_default/_markup/render-table.html` wraps tables in `.prose-table-wrap` for horizontal scrolling; `_default/_markup/render-image.html` emits `.md-figure` blocks with optional captions and automatic `.webp` `<picture>` fallbacks when present under `static/`.
- **Smart Links & Shortcodes**: `_default/_markup/render-link.html` adds `target="_blank" rel="noopener noreferrer"` to external URLs, alongside shortcodes for `admonition`, `button`, `details`, `figure`, `mermaid`, and `terminal`.

### Site Sections & Navigation
- **Home (`/`)**: Editorial hero paired with the Interactive Shell, `01 // Selected Work` (featured writeups), `02 // Engineering` (featured projects), `03 // Telemetry` (auto-counted stats dashboard), `04 // Log` (latest 5 chronological activities), and Contact CTA. Each band uses subtle, distinct CSS geometric background layers.
- **Writeups (`/writeups/`)**: Platform filter bar, platform summary strip, paginated writeup cards (`12` per page), and categorized walkthroughs across Vulnyx (`36`), TryHackMe (`9`), HackMyVM (`4`), Hack The Box (`1`), OverTheWire (`1`), and OWASP Juice Shop (`1`).
- **Projects (`/projects/`)**: Security tools and development builds with technology stacks, feature highlights, screenshots, and repository links (`4` published projects).
- **Notes (`/notes/`)**: Topic-indexed study notes and cheat sheets with Giscus comments enabled by default.
- **Activity (`/activity/`)**: Complete chronological feed (`56` combined writeup and project records) dynamically sorted by timestamp via `partials/build-activities.html`.
- **About (`/about/`) & Contact (`/contact/`)**: Dossier header, training milestones (`data/timeline.yaml`), social channels (GitHub, LinkedIn, Discord, Email), and validated contact form.
- **Legal, Feeds & Error Pages**: Dedicated `/privacy-policy/` and `/terms-and-conditions/` pages, custom `404.html`, RSS output, and JSON-LD schemas (`website`, `person`, `page`, `article`, `breadcrumb`).

---

## Visual System

| Token | Value | Usage |
| --- | --- | --- |
| Primary Background | `#0B0F19` | Main canvas and alternating bands |
| Secondary Surface | `#111827` | Cards, panels, terminal headers, alternating sections |
| Elevated / Card Surface | `#161E2E` / `#1F2937` | Interactive hover surfaces and cards |
| Primary / Secondary Accent | `#FF6B00` / `#FF8C00` | CTAs, active borders, markers, telemetry values |
| Highlight / Soft Accent | `#FFA726` / `#FFB74D` | Links, inline code, subtle highlights |
| Borders | `#374151` / `#263244` | Sharp `2px` geometric frames and dividers |
| Text Hierarchy | `#FFFFFF` / `#CBD5E1` / `#94A3B8` | Headings, body copy, muted metadata |

---

## Project Structure

```text
.
├── .github/workflows/deploy.yml   # GitHub Actions build & GitHub Pages deployment
├── archetypes/                    # Hugo content templates (default, writeup, project, note)
├── assets/css/                    # Compiled Tailwind/PostCSS stylesheet consumed by Hugo
├── config/
│   ├── _default/
│   │   ├── hugo.toml              # Base config, Goldmark parser, Chroma, TOC, taxonomies
│   │   ├── menus.toml             # Main header, footer, and legal navigation menus
│   │   └── params.toml            # Branding, social links, analytics, Giscus, SEO, features
│   └── production/hugo.toml       # Production baseURL override
├── content/
│   ├── about/                     # About page content
│   ├── activity/                  # Full chronological activity index
│   ├── contact/                   # Contact page content
│   ├── notes/                     # Topic-based technical notes and cheat sheets
│   ├── privacy-policy/            # Privacy Policy markdown page
│   ├── projects/                  # Security tool and software engineering builds
│   ├── terms-and-conditions/      # Terms and Conditions markdown page
│   └── writeups/                  # Platform folders (vulnyx, tryhackme, hackmyvm, htb, etc.)
├── data/
│   ├── site.yaml                  # Author identity, intro text, location, social URLs
│   ├── stats.yaml                 # Telemetry labels and optional manual counter overrides
│   ├── terminal.yaml              # Interactive Shell prompt, banner, and command outputs
│   └── timeline.yaml              # Training and milestone entries rendered on /about/
├── static/                        # Static images (WebP/PNG/SVG), favicons, downloadable files
└── themes/cyber-ember/
    ├── assets/css/                # main.css (Tailwind source) & chroma.css (code blocks/syntax)
    ├── assets/js/                 # Modular frontend scripts bundled into js/bundle.js
    └── layouts/                   # Page templates, partials, render hooks, and shortcodes
```

---

## Local Development

### Prerequisites

- **Hugo Extended** (`>= 0.162.1` recommended, matching CI)
- **Node.js** (`20`–`22`, see `engines` in `package.json`) and **npm**

### Install Dependencies

```bash
npm install
```

### Run Development Server

Builds `assets/css/style.css` and starts the Hugo dev server with drafts enabled:

```bash
npm run dev
```

Open [http://localhost:1313](http://localhost:1313) in your browser.

### Available npm Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `npm run build:css && hugo server -D --disableFastRender` | Compile CSS and run live local server |
| `npm run build:css` | `postcss themes/cyber-ember/assets/css/main.css -o assets/css/style.css` | Compile Tailwind CSS and Autoprefixer |
| `npm run build` | `npm run build:css && hugo --minify --gc --environment production && npx pagefind --site public` | Full production build with search index |
| `npm run pagefind` | `npx pagefind --site public` | Rebuild Pagefind search index from `public/` |

---

## Creating & Updating Content

### Author New Pages with Archetypes

```bash
hugo new writeups/hackthebox/machine-name.md
hugo new projects/project-name.md
hugo new notes/linux/note-name.md
```

- Published non-draft writeups and projects automatically feed into the **03 // Telemetry** counters, **04 // Log** on the homepage, and the **`/activity/`** timeline.
- Set `featured: true` in front matter to promote entries to **Featured Writeups** (top 3) or **Security Projects & Tools** (top 4) on the homepage.

### Data & Configuration Files

- **`data/terminal.yaml`**: Add or edit Interactive Shell commands and outputs.
- **`data/stats.yaml`**: Override auto-counted metrics or configure manual values such as `learning_hours`.
- **`data/timeline.yaml`**: Update milestones displayed on the About page.
- **`config/_default/params.toml`**: Manage social links, Giscus repository settings, Plausible domain, FormSubmit contact endpoint, and feature flags.
- **`config/_default/menus.toml`**: Manage top navigation, footer links, and legal links.

---

## Deployment

Pushes to `main` trigger [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which checks out full Git history (`fetch-depth: 0`), installs npm packages on Node 22, installs Hugo Extended `0.162.1`, runs `npm run build`, and deploys `public/` to GitHub Pages.

For fork or repository setup:
1. Enable **GitHub Pages** with **GitHub Actions** as the source.
2. Enable **GitHub Discussions** and update `[comments]` in `config/_default/params.toml` if using Giscus on a different repository.

---
