TYLER NICHOLAS FOUNDATION | OPPORTUNITY HUB

INSTALL
Extract the ZIP into the current TNF website repository root, preserving paths.
Public page: /opportunities/
New public assets: assets/tnf-opportunities/
Keep the existing About V2 stylesheet/script, TNF shared navbar/footer and homepage assets.

MANAGEMENT PORTAL
This patch is based on TNF Management Portal v2.3, the last supplied portal ZIP.
Replace management/index.html, bootstrap.js, portal.js and modules.js; add
management/opportunity-fields.js. The index/bootstrap/import versions are bumped
so the updated editor is loaded. If the portal has been independently modified
since v2.3, merge these edits instead of overwriting those newer modifications.
No login/authentication behavior, database privileges or other editor routes
are changed. Do not use a service role key in the frontend.

Under Operations > Opportunities:
1. New content: choose opportunity, and enter a unique URL slug.
2. Open the editor, select English, enter title and summary.
3. Complete the new dedicated opportunity listing fields.
   The ten public categories and funding choices are defined once in
   assets/tnf-opportunities/schema.js and imported by both the portal and hub.
   Career / job vacancies retain their separate category and are excluded
   from the Opportunity Hub so they may be used on a dedicated careers page.
4. Enter age limits only when stated, select funding/format, provide full
   eligibility and an official application URL. Enter the deadline in Seychelles
   time, or leave blank for no fixed deadline. Enter verified details only.
   The featured checkbox controls the featured section on the public hub.
5. Save new draft, review if necessary, then Publish with the authorized
   publishing account. A new published version replaces the live listing.
   Archive the currently live version to remove it.
6. Refresh the public page. Only English, published, unexpired, non-career
   records from the existing tnf_published_content snapshot are displayed.
   Legacy aliases are normalized; unknown categories can still show in the
   unfiltered listing. Age filters use stated bounds, not unknown requirements.

The existing phase 02 SQL already supports this JSON metadata and publication
workflow. No new SQL, public INSERT permission, new database table or migration
is needed if the existing CMS is installed. The portal's current RLS and
content.edit/content.publish permissions remain the authorization boundary.

APPLICATIONS & PUBLIC SUBMISSIONS
External applications link to the official site. For a TNF opportunity, choose
TNF application form and paste an approved, already-accessible HTTPS form URL
(such as a TNF-authorized hosted form). The protected phase 04 submission RPC
is service-role-only and requires a trusted server endpoint; it has deliberately
not been made publicly writable. A direct native TNF form integration is
pending a trusted submission endpoint.

The public opportunity suggestion form prepares an email to
opportunities@tyler-nicholas-foundation.online. The visitor must send the draft
through their own mail app. Authorized staff review email and create the
opportunity in the existing CMS; the form does not pretend to save to the
database. No newsletter data is collected yet. Connect the email service later.
Create and verify opportunities@tyler-nicholas-foundation.online before launch.

SHARING & REMINDERS
Individual live opportunity links open the matching detail dialog.
Share links: native device share where available, copy link, WhatsApp, Facebook,
LinkedIn, X and email. Copy the link for Instagram or Threads if native sharing
does not offer those apps. Static hosting shares the page's general preview
rather than generating unique social preview metadata for every record.
Calendar downloads are standard .ics files with a reminder one day before
the deadline; the visitor must import the file and their calendar app determines
notification behavior. Opportunities close at the stored deadline (date-only
legacy records expire at the end of that date in Seychelles time).

VALIDATION
Validated shared options, portal serialization, filtering, deadline handling,
HTML links, simulated published feed, expiry exclusion, featured display,
deep links, application/share controls and calendar action. The TNF Supabase
project is not accessible through the connected account; live authenticated
publishing, mail delivery, deployed browser rendering and real calendar import
have not been tested. No fabricated opportunity listings are included.
