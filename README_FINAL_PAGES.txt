TYLER NICHOLAS FOUNDATION | REMAINING WEBSITE PAGES

This incremental ZIP completes the remaining eight public routes in the
existing TNF navigation and footer. It also provides a missing-page fallback
(404.html, subject to the hosting platform) and sitemap.xml.

  /news/       Published articles with keyword/category filters and share links
  /events/     Published events with upcoming/past/undated filters and details
  /resources/  Published guides, publications, governance documents, reports
  /faq/        Searchable FAQ covering Foundation participation and services
  /contact/    General enquiry, full office and Board directory, contact form,
               private secretaries, social media and flagship programme links
  /privacy/    Draft website privacy notice for institutional review
  /terms/      Draft website terms of use for institutional review
  /legal/      Institutional information, policy and accessibility links

INSTALLATION
Extract into the root of the existing repository, preserving paths. Install
the prior Homepage V7, About V2, Governance and Board Contact updates,
Programmes, Opportunity Hub, and Get Involved packages first. These are
additions to that website, not a replacement for the previously approved
public pages. The existing shared navbar/footer and About V2 CSS/JS are
reused unchanged. All linked routes/anchors in the existing homepage,
navbar and footer passed offline checks across the locally assembled packages.
A sitemap of the 21 public routes is included; merge with any existing
sitemap if you have independently added pages. The sitemap excludes the
management portal and missing-page fallback.

MANAGEMENT PORTAL
The included management files are based on the Get Involved update, which
includes the Opportunity editor and recognition controls. Copy them into
your existing management folder, retaining its config.js, portal.css,
authentication assets and any independent newer changes. In particular:
  Website > Newsroom: article, resource and publication
  Operations > Events: event
  Website > Pages & settings: governance_document and impact_report
The new publication-fields.js imports the public schema from
assets/tnf-completion/schema.js, so keep that file in place.
Create a unique slug and English title/summary, add the relevant structured
fields and full content using page sections, then save draft and follow the
existing review/publish process. Archive a live revision to remove it.
Only published English records from tnf_published_content are loaded.
News, events, resources and reports display their real published data;
there are no example or fabricated listings. On a connection failure, the
page reports that content could not be loaded, not that none exists.
Events use Seychelles time (UTC+4) and move into the Past filter after their
end, or the start date/time if no end has been supplied. Date-only existing
records remain active through the stated day. The portal allows an unconfirmed
date. For events, provide an approved public registration/information URL;
no native event registration or capacity claims are generated.
Resources: enter an approved public document URL and optional type/edition.
All public media/document URLs must be appropriate for public release. Share
links use a query parameter that opens the published article/event/resource
detail. The existing CMS schema already supports the body metadata, so no
new SQL or public-write policy is included. Do not expose service keys.

CONTACT DIRECTORY
All 10 named Board/executive members and both private secretaries are taken
from the user's approved Board Contact update. The 12 supplied telephone
numbers are clickable, as are all 13 previously supplied or planned email
addresses. Where the Board page had no dedicated individual mailbox, the
public directory routes email to info@ with the relevant office as subject.
No new individual email aliases, office address, hours, or registration
number are invented. Confirm the numbers are approved for public display,
and that all previously planned aliases have been activated and tested.
The enquiry form prepares an email draft for the visitor to send; it does
not transmit or store the form in Supabase. Direct backend submission
requires a trusted submission endpoint and appropriate safeguards.

POLICIES
The privacy, terms and legal pages are website-content drafts, not legal
advice or an assertion of legal compliance. The Foundation should review and
formally approve the wording before publication, including actual hosting,
external processing, retention, safeguarding procedures, registration details
and the operation of aliases. Confirm actual practices and applicable
requirements. Do not state that a formal safeguarding policy exists until
adopted. No physical office address or registration number was supplied.
Review again whenever online forms, analytics, payments or newsletters are
introduced.

VALIDATION
JavaScript syntax, shared schema rules, publication editor values, event
expiry, directory contacts, and internal routes/anchors were checked
offline. Live Supabase data, email delivery and browser visual rendering
still require deployment testing. Responsive layouts include mobile
breakpoints and shared navigation, loader, scroll progress and back-to-top
controls. Before launch, smoke-test the site on mobile and desktop, publish
and archive one test listing per content kind, and verify the relevant
mailboxes and approved registration links.
