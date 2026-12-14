TYLER NICHOLAS FOUNDATION — HOMEPAGE V4
14 December 2026

INSTALLATION
1. Keep a backup or Git commit of the existing website.
2. Extract this ZIP and replace the root index.html.
3. Merge assets/tnf-home/ and components/ into the repository root. Keep all other files and folders, including the Management Portal and existing subpages.
4. Commit to the GitHub Pages publishing branch. Wait for deployment and hard-refresh the site.

SHARED WEBSITE COMPONENTS
components/navbar.html  — navigation links and logo
components/footer.html  — footer links, social accounts and copyright
components/site.css     — shared navigation/footer styles
components/site.js      — loads the two HTML components and handles menu interaction

All four files are needed. Links and asset paths are root-relative for the Foundation's custom domain. The homepage is already wired to them. To adopt these on an existing or new public subpage, include these in its <head>:

<link rel="stylesheet" href="/components/site.css?v=4">
<script defer src="/components/site.js?v=4"></script>

Replace the page's existing navigation and footer with these slots (do not keep the old duplicate components):

<div class="tnf-nav-slot" data-tnf-component="navbar">
  <div class="tnf-fallback-nav"><a href="/">Home</a><a href="/contact/">Contact</a></div>
</div>

<div data-tnf-component="footer">
  <footer class="tnf-footer tnf-fallback-footer"><a href="/contact/">Contact</a> · <a href="/privacy/">Privacy</a><p>© Tyler Nicholas Foundation. All rights reserved.</p></footer>
</div>

Use the same Plus Jakarta Sans font link as the homepage if the subpage does not already use it. After a page adopts the components, changing navbar.html or footer.html updates it automatically on reload. Old pages that have not yet adopted them remain unchanged. This ZIP does not replace existing subpages. Do not insert public components into private management screens unless specifically desired. Components are fetched from the same origin; minimal fallback links remain if the request fails or JavaScript is disabled. Preview via an HTTP server, not by double-clicking index.html from the filesystem.

DESIGN
Original TNF homepage source (Pasted text(7).txt) used as the reference: Plus Jakarta Sans, charcoal footer #0E1A13 with #2E9E44 top border, original editorial introduction, white Chairman section, soft-green pillar card grid, photographic banner, white programme cards and restrained green accents. Retains the approved V3 content and newer sponsorship section. Top utility bar and scroll-progress indicator removed; published announcements moved into the news section. Hero contains only the centred welcome and slogan. Search is full content width; Seychelles time is shown underneath, with day/date/month/year and 24-hour clock including seconds. No hero buttons or glowing dot. Loading animation and back-to-top retained. Footer copyright centred. Management Portal remains a small footer link; real authentication is handled by the existing portal.

BACKEND AND PUBLICATION
No SQL, Edge Functions, credentials, or backend configuration changed. Existing read-only public CMS integration retained. Published CMS records may override editable homepage text; check those records after deployment. Search covers known site destinations and loaded published records, not a full-site crawler. Newsletter registration remains inactive. No invented news, partner logos or statistics. Maintenance mode remains governed by the existing backend flag. Pillar allocations remain proposed pending Board adoption. Confirm rights and consent for public photographs before publishing. Internal meeting photographs are excluded.

TESTING
Offline Chromium harness with actual component HTML/CSS/JS and local assets embedded, simulated empty public API responses and simulated component fetches. Tested 1920, 1440, 1280, 1100, 1024, 820, 768, 390 and 320px widths: no horizontal overflow, no broken loaded images, no JavaScript exceptions. Mobile menu and submenu keyboard dismissal, search, clock and back-to-top passed. Live network navigation was blocked by the test environment; real GitHub Pages fetches, live Supabase, Google font loading and existing subpage destinations must be verified after deployment. Preview uses system font fallback. No GitHub changes made.
