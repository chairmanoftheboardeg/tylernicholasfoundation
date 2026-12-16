TYLER NICHOLAS FOUNDATION — PROGRAMMES PAGE

INSTALL
Extract programs/ and assets/tnf-programmes/ into the existing website repository root.
The page is /programs/ — the URL already used by the existing shared navbar and footer. The three flagship links go to /#foodshare-seychelles, /#seychelles-national-model-united-nations and /#project-pulse, which exist in Homepage V7.
The supplied V7 transparent programme logos are copied into the new asset folder. No homepage, About page, shared component or Management Portal files are overwritten. Keep the existing assets/tnf-about/about.css and about.js (V2), components/site.css and site.js, and assets/tnf-home/mark.png and favicon.png.

PUBLISHING ADDITIONAL PROGRAMMES
The saved TNF backend phase 02 already contains the programme content type, RLS, versioned CMS revisions and the public tnf_published_content snapshot. The existing Management Portal v2.3 includes Operations > Programmes & projects. This page reads that existing public snapshot with the website's publishable key; it does not create a new table or write from the public site.

1. In the portal, open Operations > Programmes & projects.
2. Select New content, choose programme (not project), and enter a unique URL slug.
3. Add the English title and summary. Optional page sections may contain headings, text, lists, public media and links.
4. Optional additional structured fields (JSON) for the programme listing:
   { "logo_url": "https://...", "url": "https://..." }
   Use actual approved public HTTPS URLs, or omit either field. A public image_url or media.url also works.
5. Save new draft. Submit for review if appropriate. An authorized content publisher must publish the revision.
6. Refresh /programs/. A successfully published non-flagship English programme is displayed here. Edits appear when a new revision is published. Archive the currently live revision to remove it from the public list.
Flagship programme records with the homepage's reserved slugs (foodshare, food-share-seychelles, foodshare-seychelles, snmun, seychelles-national-model-united-nations, pulse, project-pulse) are excluded from the additional list to prevent duplication. The three fixed flagship descriptions in this release are separate approved editorial content.
The additional-programmes section and its local nav link stay hidden when no published programmes are returned or the connection fails. Drafts are not exposed. No statuses or launch dates are displayed.

CONTACT
Create/confirm programmes@tyler-nicholas-foundation.online and partnerships@tyler-nicholas-foundation.online before deployment. These are the approved programme enquiry alias and the proposed partnerships alias from the homepage work.

VALIDATION
The saved SQL and portal source confirm the CMS workflow and expected fields. The public listing has been tested locally with simulated published, empty and failed API responses. The TNF Supabase project was not accessible through the connected Supabase account, so live reads and authenticated publishing have not been verified. No schema migration is needed if the existing phase 02 CMS and portal are installed. The page uses responsive CSS, but a live browser rendering check was unavailable in this environment.
