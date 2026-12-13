TYLER NICHOLAS FOUNDATION — PUBLIC HOMEPAGE / RELEASE 2

INSTALLATION (GitHub Pages)
1. Back up the existing root index.html (previous homepage).
2. Extract this ZIP. Copy index.html into the repository root, replacing only the old root index.html.
3. Merge assets/tnf-home/ into the existing assets/ folder. Do NOT delete or replace the entire assets folder or any existing page directory, management folder, CNAME or configuration file.
4. Commit and wait for GitHub Pages deployment. Open the homepage and hard refresh.
5. If the new homepage shows the maintenance notice, check the existing tnf_maintenance.enabled setting through the authorised management workflow. No database change is made by this package.

CONTENT
The supplied hero video (1920 x 720, 30 seconds) is included unchanged. Its full aspect ratio is preserved on every screen, rather than cropping its message. The banner is the poster and static fallback. The original Chairman photograph and signature are included unchanged. Programme logos have display copies cropped only to reduce white margins; original files are also included. The footer is white, has centered copyright, and uses the five supplied social URLs. A dedicated social media section uses larger brand-coloured icons and direct links. The new responsive design includes a rounded sticky navigation bar, hover menus, mobile menu, mission and vision panels, a compact Chairman message with an uncropped portrait, programme cards, opportunity tiles, dark green sections, and subtle reduced-motion-aware entrance animations. The approved 2027 launch statuses and contact details are in index.html.

CMS INTEGRATION
home.js uses the existing TNF project and its publishable key, with anonymous GET requests only to tnf_published_content and tnf_maintenance. No new SQL, external JS libraries, Edge Functions or privileged credentials are needed for the homepage. The installed schema in SQL 02 and SQL 06 explicitly grants anonymous SELECT on those public tables. Live API reachability, current rows and publication workflow must still be verified on deployment. The test environment cannot resolve the TNF Supabase host and the connected Supabase account exposes only a different project. No live DB writes were attempted.

The page displays the approved static content if the API is unreachable or the CMS is empty. News, events, announcements, opportunities, impact statistics, careers and partner sections use published English rows only. Empty impact, careers and partner sections remain hidden. Static navigation and footer are retained to preserve the existing sitemap. The homepage is English; the database retains its multilingual structure. Other pages still use their existing implementation and are not migrated by this release. Published records open a native detail dialog on the homepage, avoiding reliance on the old backend's detail pages. Explicit approved URLs can be included in the records. The public homepage never reads private HR/talent records.

Suggested existing CMS conventions (no new table or content kind required):
- page / home: body.sections = [{"key":"introduction","heading":"...","text":"..."}]. Supported fixed keys: introduction, chairman, pillars, programmes, opportunities, news-events, get-involved. The editor's standard heading/text fields are also recognised for common heading names. Other non-hero sections render after the fixed sections. Navigation, footer, video, signature and fixed layout are maintained in the frontend in this release. Contact and Resources are grouped under Explore to give the logo and primary navigation more room.
- section / pillars: body.items = [{"title":"Official pillar name","description":"Approved description"}, ...] (exactly five). Alternatively use the home pillars section items. The existing site has an older three-pillar page and a separate reference to five areas, but the exact current five names could not be verified. No names were invented; the five-pillar list appears only when five published entries exist. The general section and existing pillars link are retained.
- programme or project: slugs foodshare-seychelles, seychelles-national-model-united-nations (or snmun), project-pulse; title, summary; body.status, body.image_url, body.url.
- article: title, summary, published_at, body.sections (optional), body.url (optional).
- event: body.starts_at, body.ends_at (optional), body.location, body.url (optional).
- opportunity: body.deadline or body.closes_at, body.eligibility, body.url. Careers: publish an opportunity with body.category set to career, job, vacancy or employment; optional department and employment_type. Do not expose private recruitment tables.
- impact_statistic: body.value (number or text), title (label).
- partner: title, body.logo_url, body.website. Only publish formally confirmed partners.
- announcement: title/summary, body.starts_at, body.ends_at, body.url (optional).
- Media: use relative site asset paths or approved public media URLs from the TNF Supabase public storage buckets. Text is rendered as text, not raw HTML.

MANAGEMENT PORTAL CONVENIENCE GATE
The small lock in the header (and Management Portal in the footer and maintenance notice) opens an access dialog. Enter the temporary password supplied by the Chairman to reveal the actual link to /management/. The dialog resets each time it closes. No passwords are transmitted, stored in local storage or used to sign in to Supabase. This is ONLY a client-side visibility gate: the password is in public JavaScript and the destination URL can be accessed directly. It is not authentication or a security boundary. Do not reuse this password for any real account. The existing portal's own authentication, MFA and backend permissions must remain enabled. No portal files are changed.

TESTING
Node syntax check passed. Chromium executed the actual page HTML, CSS and JavaScript with embedded media in an isolated harness because direct navigation is blocked. Ten viewport sizes passed: 1920x1080, 1440x900, 1280x720, 1251x800, 1024x768, 768x1024, 430x932, 390x844, 320x568, 844x390. Checked horizontal overflow, desktop hover menus, mobile menu and Escape, wrong and correct access passwords, dialog reset, video playback/pause, scroll reveal, uncropped square portrait, back-to-top, simulated five pillars and article content and record dialog. The desktop and mobile previews are captured with reduced motion enabled, so the video shows its poster. Actual device/browser and live backend testing remain outstanding. No GitHub or database changes made.
