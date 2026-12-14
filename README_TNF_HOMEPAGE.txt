TYLER NICHOLAS FOUNDATION — HOMEPAGE V3
14 December 2026

DEPLOYMENT
1. Back up the current root index.html (or keep the Git commit for rollback).
2. Replace root index.html with the file in this ZIP.
3. Merge assets/tnf-home/ into the existing assets directory. Do not delete other website files, folders, assets or the management portal.
4. Commit to the GitHub Pages publishing branch. Wait for deployment, then hard-refresh the website.
5. Check that the public site is visible and open the main links on desktop and mobile.

This is a homepage-only release. No other page or database is changed. If the Supabase maintenance flag is enabled, the maintenance view will still appear by design. Use the existing authorised management workflow to disable maintenance before the public presentation, if appropriate. Do not change the database just to test this package.

DESIGN
- Cinematic green wave/logo loading sequence with independent CSS timeout and reduced-motion support.
- Original-style white sticky navigation, desktop hover menus, mobile menu, full-width Seychelles photograph and hero actions.
- Seychelles local clock, search of site destinations and loaded published records, scroll progress and back-to-top.
- Foundation introduction, mission/vision, short Chairman message with portrait/signature/contact, five proposed pillars, three flagship programmes (2027), opportunities, national youth section, news/events, careers, partnerships and sponsorship, get involved, social channels, white footer.
- Management Portal is a small direct footer link per latest selection. Real authentication remains the responsibility of the existing portal. No temporary client-side password gate is included.
- The three internal meeting photos are deliberately excluded because the slides display internal Board information. The other group photographs are used as general youth context, not as evidence of a particular Foundation activity or partnership. Confirm consent and rights for all public photos, including the landscape, before publication.
- Pillar framework and leadership allocations are proposals pending formal Board adoption. The two other Directors General have cross-Foundation roles rather than being assigned a separate pillar.
- Newsletter registration is not activated; the homepage points visitors to the official social channels instead.

BACKEND
Existing new-project public REST integration retained, using only the publishable key. No new SQL or Edge Functions. Published content can override the corresponding static text and programme data; review published CMS records for stale copy. Public feeds and maintenance are fetched independently with a timeout. No invented news, partner logos or impact statistics. If the API cannot be reached, approved static content remains visible. Search is limited to the known site destinations and public records loaded by this homepage, not a full-site crawler.

TESTS
JavaScript syntax check passed. Offline Chromium rendering harness tested the HTML, CSS and JS with embedded local assets and a simulated fetch response; browser network policy prevented normal URL navigation in the test environment. Tested at 1920x1080, 1440x900, 1280x720, 1150x800, 1024x768, 820x1180, 768x1024, 430x932, 390x844, 320x568. No horizontal overflow or broken local images in these tests. Mobile menu, keyboard dismissal, static search, published record search/detail, back-to-top, loading dismissal, simulated maintenance and offline fallback passed. No JS exceptions in harness. Live Supabase request failed due to network access; live API, Google font loading, subpage destinations and deployment remain to be verified. The preview uses the system font fallback; the site requests Plus Jakarta Sans when available. No GitHub changes were made.
