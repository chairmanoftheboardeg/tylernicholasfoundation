TYLER NICHOLAS FOUNDATION — PUBLIC HOMEPAGE / RELEASE 1

INSTALLATION (GitHub Pages)
1. Back up the existing root index.html (maintenance page).
2. Extract this ZIP. Copy index.html into the repository root, replacing only the old root index.html.
3. Merge assets/tnf-home/ into the existing assets/ folder. Do NOT delete or replace the entire assets folder or any existing page directory, management folder, CNAME or configuration file.
4. Commit and wait for GitHub Pages deployment. Open the homepage and hard refresh.
5. If the new homepage shows the maintenance notice, check the existing tnf_maintenance.enabled setting through the authorised management workflow. No database change is made by this package.

CONTENT
The supplied hero video (1920 x 720, 30 seconds) is included unchanged. Its full aspect ratio is preserved on every screen, rather than cropping its message. The banner is the poster and static fallback. The original Chairman photograph and signature are included unchanged. Programme logos have display copies cropped only to reduce white margins; original files are also included. The footer is white and uses the five supplied social URLs. The approved 2027 launch statuses and contact details are in index.html.

CMS INTEGRATION
home.js uses the existing TNF project and its publishable key, with anonymous GET requests only to tnf_published_content and tnf_maintenance. No new SQL, external JS libraries, Edge Functions or privileged credentials are needed for the homepage. The installed schema in SQL 02 and SQL 06 explicitly grants anonymous SELECT on those public tables. Live API reachability, current rows and publication workflow must still be verified on deployment. The test environment cannot resolve the TNF Supabase host and the connected Supabase account exposes only a different project. No live DB writes were attempted.

The page displays the approved static content if the API is unreachable or the CMS is empty. News, events, announcements, opportunities, impact statistics, careers and partner sections use published English rows only. Empty impact, careers and partner sections remain hidden. Static navigation and footer are retained to preserve the existing sitemap. The homepage is English; the database retains its multilingual structure. Other pages still use their existing implementation and are not migrated by this release. Published records open a native detail dialog on the homepage, avoiding reliance on the old backend's detail pages. Explicit approved URLs can be included in the records. The public homepage never reads private HR/talent records.

Suggested existing CMS conventions (no new table or content kind required):
- page / home: body.sections = [{"key":"introduction","heading":"...","text":"..."}]. Supported fixed keys: introduction, chairman, pillars, programmes, opportunities, news-events, get-involved. The editor's standard heading/text fields are also recognised for common heading names. Other non-hero sections render after the fixed sections. Navigation, footer, video, signature and fixed layout are maintained in the frontend in this release.
- section / pillars: body.items = [{"title":"Official pillar name","description":"Approved description"}, ...] (exactly five). Alternatively use the home pillars section items. The existing site has an older three-pillar page and a separate reference to five areas, but the exact current five names could not be verified. No names were invented; the five-pillar list appears only when five published entries exist. The general section and existing pillars link are retained.
- programme or project: slugs foodshare-seychelles, seychelles-national-model-united-nations (or snmun), project-pulse; title, summary; body.status, body.image_url, body.url.
- article: title, summary, published_at, body.sections (optional), body.url (optional).
- event: body.starts_at, body.ends_at (optional), body.location, body.url (optional).
- opportunity: body.deadline or body.closes_at, body.eligibility, body.url. Careers: publish an opportunity with body.category set to career, job, vacancy or employment; optional department and employment_type. Do not expose private recruitment tables.
- impact_statistic: body.value (number or text), title (label).
- partner: title, body.logo_url, body.website. Only publish formally confirmed partners.
- announcement: title/summary, body.starts_at, body.ends_at, body.url (optional).
- Media: use relative site asset paths or approved public media URLs from the TNF Supabase public storage buckets. Text is rendered as text, not raw HTML.

TESTING
Node JavaScript syntax check passed. Chromium executed the actual page HTML, CSS, JavaScript and embedded media in an isolated test harness (direct localhost navigation was blocked). Tested 1920x1080, 1440x900, 1280x720, 1181x800, 1024x768, 768x1024, 430x932, 390x844, 320x568, 844x390. No horizontal overflow or uncaught JS errors; tested menu, dropdowns, Escape, image decoding, actual video playback and pause, reduced motion, simulated published CMS data, detail dialog, maintenance mode and failed API fallback. These are Chromium viewport simulations, not physical device or live deployment tests. No GitHub changes made.
