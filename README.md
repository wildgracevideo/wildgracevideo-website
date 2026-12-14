# Wild Grace Productions Website

Nuxt application for the business [website](https://www.wildgracevideo.com/) of Wild Grace Productions, a Denver-based video production company.
There are two main sections of the website the public-facing section setup to give an overview of the business and acquire new clients, and the
admin section (all /admin/\* paths) setup for admins to manage the website.

The website is built using Nuxt3, Tailwind CSS, and Drizzle. The website is hosted using Netlify, the database is hosted using PlanetScale,
the site's shop is using Stripe for payment processing, and transactional emails are sent using SendGrid. The admin section of the site contains
pages for managing customer inquiries, an overview of products purchased on the shop, and a CMS for the website built using DecapCMS.

## Developer Guide

### Setup

Make sure to install the dependencies:

-   Install [mise](https://mise.jdx.dev/getting-started.html#installing-mise-cli)

```bash
mise trust .node-version
mise install
npm install
```

### Development Server

Start the development server on `http://localhost:3000`:

```bash
npm run dev
```

### Production

Build the application for production:

```bash
npm run build
```

`npm run build` and `npm run generate` run `npm run video:metadata` before
Nuxt starts. This scans CMS video fields on the Wild Grace CDN, reads DASH,
MP4 and WebM durations, and checks for matching HLS playlists. The server
uses `.cache/video-metadata.json` for both the sitemap and structured data.
Netlify restores and saves `.cache/video-probes.json` to revalidate unchanged
files without reading them again. Transient failures reuse cached values when
available. To refresh metadata locally, run `npm run video:metadata` and
restart the dev server.

Locally preview production build:

```bash
npm run preview
```

### DB Setup

Mac CLI Installation:

```bash
brew install tursodatabase/tap/turso
```

Authenticate with DB:

```bash
turso auth login
```

Get Shell for DB:

```bash
turso db shell wgv-admin
```

### DB Updates

Create migration file:

```bash
npx drizzle-kit generate:sqlite
```

Update dev db:

```bash
npm run migrate
```

Update prd db:

```bash
npm run prd-migrate
```
