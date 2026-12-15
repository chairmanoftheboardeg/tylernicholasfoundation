TYLER NICHOLAS FOUNDATION — HOMEPAGE V6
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

<link rel="stylesheet" href="/components/site.css?v=6">
<script defer src="/components/site.js?v=6"></script>

Replace the page's existing navigation and footer with these slots (do not keep the old duplicate components):

<div class="tnf-nav-slot" data-tnf-component="navbar">
  <div class="tnf-fallback-nav"><a href="/">Home</a><a href="/contact/">Contact</a></div>
</div>

<div data-tnf-component="footer">
  <footer class="tnf-footer tnf-fallback-footer"><a href="/contact/">Contact</a> · <a href="/privacy/">Privacy</a><p>© Tyler Nicholas Foundation. All rights reserved.</p></footer>
</div>

Use the same Plus Jakarta Sans font link as the homepage if the subpage does not already use it. After a page adopts the components, changing navbar.html or footer.html updates it automatically on reload. Old pages that have not yet adopted them remain unchanged. This ZIP does not replace existing subpages. Do not insert public components into private management screens unless specifically desired. Components are fetched from the same origin; minimal fallback links remain if the request fails or JavaScript is disabled. Preview via an HTTP server, not by double-clicking index.html from the filesystem.

DESIGN
V6 retains the V5 homepage structure. The announcement bar above navigation uses Foundation deep green (#416D25), with white fading text and a pause control. The five-second loader remains, with reduced-motion bypass. The new Chairman photograph is the original uploaded WebP, unchanged; a separate alpha mask (chairman-mask.png) hides the wall in CSS while retaining the Chairman and Seychelles flag. The name uses Allura with local cursive fallbacks; no personal email, phone or signature image is displayed. Pillars use aligned title and description columns with small numbers, and programmes use a three-column editorial layout that stacks on mobile. Social icons in the homepage and footer use the Foundation's green palette. News and events are independently hidden when their respective published feeds are empty, and the parent section is hidden if both are empty. If a feed cannot load, it stays hidden. Past events are not shown.

The Chairman image and mask must be deployed together. When replacing the image in the future, replace or remove the matching CSS mask as well. The original unused group photograph remains available for a future page.

EMAIL ALIASES — CREATE BEFORE PUBLISHING
The existing general email info@tyler-nicholas-foundation.online remains in use. The following new mailto links are included in the homepage; create these aliases in Zoho and verify that messages reach the intended authorised mailbox before deployment:
partnerships@tyler-nicholas-foundation.online — institutional and strategic collaboration
sponsorships@tyler-nicholas-foundation.online — financial and in-kind sponsorship
volunteering@tyler-nicholas-foundation.online — volunteer and mentor enquiries
careers@tyler-nicholas-foundation.online — recruitment enquiries
These addresses have not been provisioned by this package. They can be aliases rather than new mailboxes if supported by the existing Zoho plan. Keep info@ as the general public contact.

BACKEND AND PUBLICATION
No schema changes or Edge Functions are required. The same read-only public CMS integration is retained; announcement retrieval is now shared through components/site.js. If the earlier renovation announcement SQL has not been run successfully, the bar will remain hidden until an announcement is published. Verify with:
SELECT title, summary, published_at FROM public.tnf_published_content WHERE kind = 'announcement' AND language = 'en';
Published CMS records may override editable homepage copy; review them if old text reappears. Search covers known site destinations and loaded published records, not a full-site crawler. Newsletter registration remains inactive. No invented news, partner logos or statistics. Maintenance mode remains governed by the existing backend flag. The public governance note was removed at the user's request; this is not evidence of formal Board adoption. Confirm rights and consent for public photographs. Internal meeting photographs remain excluded.

TESTING
Offline Chromium harness using the actual HTML/CSS/JS with embedded local assets and mocked fetch responses. Nine viewport widths from 320 to 1920 pixels passed horizontal overflow checks. Verified the five-second loader, deep green announcement bar, mobile menu, keyboard dismissal, search and six news/events cases (empty, news only, events only, both, past event only and API failure). No JavaScript exceptions. Browser navigation to a real HTTP server was blocked in the test environment, so the previews use an inline offline harness, simulated renovation announcement and system font fallbacks. Live Supabase connectivity, web font loading and GitHub Pages deployment remain unverified. No GitHub changes made.
