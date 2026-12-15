TYLER NICHOLAS FOUNDATION — HOMEPAGE V5
15 December 2026

INSTALLATION
1. Keep a backup or Git commit of the existing website.
2. Extract this ZIP and replace the root index.html.
3. Merge assets/tnf-home/ and components/ into the repository root. Keep all other files and folders, including the Management Portal and existing subpages.
4. Commit to the GitHub Pages publishing branch. Wait for deployment and hard-refresh the site.

SHARED WEBSITE COMPONENTS
components/navbar.html  — navigation links, logo and announcement bar
components/footer.html  — footer links, social accounts and copyright
components/site.css     — shared navigation/footer styles
components/site.js      — loads the two HTML components, handles menu interaction and reads published announcements

All four files are needed. Links and asset paths are root-relative for the Foundation's custom domain. The homepage is already wired to them. To adopt these on an existing or new public subpage, include these in its <head>:

<link rel="stylesheet" href="/components/site.css?v=5">
<script defer src="/components/site.js?v=5"></script>

Replace the page's existing navigation and footer with these slots (do not keep the old duplicate components):

<div class="tnf-nav-slot" data-tnf-component="navbar">
  <div class="tnf-fallback-nav"><a href="/">Home</a><a href="/contact/">Contact</a></div>
</div>

<div data-tnf-component="footer">
  <footer class="tnf-footer tnf-fallback-footer"><a href="/contact/">Contact</a> · <a href="/privacy/">Privacy</a><p>© Tyler Nicholas Foundation. All rights reserved.</p></footer>
</div>

Use the same Plus Jakarta Sans font link as the homepage if the subpage does not already use it. After a page adopts the components, changing navbar.html or footer.html updates it automatically on reload. Old pages that have not yet adopted them remain unchanged. This ZIP does not replace existing subpages. Do not insert public components into private management screens unless specifically desired. Components are fetched from the same origin; minimal fallback links remain if the request fails or JavaScript is disabled. Preview via an HTTP server, not by double-clicking index.html from the filesystem.

DESIGN
V5 refines the V4 homepage rather than replacing its identity. The announcement bar is now part of the shared navigation component: a black strip with white text, gentle fading and a pause control. It appears only when the public CMS contains a current published announcement. The loader remains visible for five seconds (then fades out), with a CSS failsafe and reduced-motion bypass. Introduction copy is one paragraph with an inline green link. Mission and vision use an open two-column layout. The Chairman's existing photograph remains until the replacement is supplied; signature and personal contact details are removed. The portrait uses contain rather than crop. Pillars alternate number and text placement on desktop, with simple rows on mobile. Programmes alternate logo and text, with no card shells. Opportunities, news and events use open editorial layouts. Sponsorship has no photograph, numbered labels or buttons. Social media uses large coloured brand icon squares, and the dark footer uses the transparent emblem without a wordmark or white backing. Social SVGs are credited in THIRD_PARTY_NOTICES.txt.

To replace the Chairman photograph, overwrite assets/tnf-home/chairman.webp with the new WebP image (preferably square, 1000–1400 pixels). If the new image has a different filename or format, update the image src and dimensions in index.html. The unused original group photograph remains in the assets folder for a future page.

BACKEND AND PUBLICATION
No schema changes or Edge Functions are required. The same read-only public CMS integration is retained; announcement retrieval is now shared through components/site.js. If the earlier renovation announcement SQL has not been run successfully, the bar will remain hidden until an announcement is published. Verify with:
SELECT title, summary, published_at FROM public.tnf_published_content WHERE kind = 'announcement' AND language = 'en';
Published CMS records may override editable homepage copy; review them if old text reappears. Search covers known site destinations and loaded published records, not a full-site crawler. Newsletter registration remains inactive. No invented news, partner logos or statistics. Maintenance mode remains governed by the existing backend flag. The public governance note was removed at the user's request; this is not evidence of formal Board adoption. Confirm rights and consent for public photographs. Internal meeting photographs remain excluded.

TESTING
Offline Chromium harness using the actual HTML/CSS/JS and embedded local assets, with mocked component and Supabase responses. Nine viewport widths from 320 to 1920 pixels passed horizontal overflow checks. Tested five-second loader, announcement placement and pause, hidden bar when no records exist, mobile menu and keyboard dismissal, search, back-to-top, reduced motion, image decoding, and separate dynamic news/events feeds. No JavaScript exceptions in the harness. The previews contain a simulated renovation announcement; live Supabase connectivity and real GitHub Pages deployment remain unverified. Preview uses system font fallback. No GitHub changes made.
