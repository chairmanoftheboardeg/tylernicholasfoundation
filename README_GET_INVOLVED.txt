TYLER NICHOLAS FOUNDATION | GET INVOLVED SECTION

INSTALL
Extract into your existing TNF website repository, preserving paths.
This is an incremental patch for the current website, not a full website replacement.
Install the previous TNF_Opportunity_Hub.zip first, including its public assets
and management editor. Keep the existing homepage assets, About V2 assets,
components/site.css, components/site.js, and existing management configuration.

Public routes:
  /get-involved/   Overview and consent-based recognition
  /volunteer/      Volunteer & mentor application enquiries
  /partners/      Partnerships & sponsorship enquiries
  /careers/       Unpaid roles, filters, expiry and application links
  /donate/        Contribution information and in-person arrangements
The shared navbar and footer link to these pages and to
/opportunities/#submit-opportunity. Merge the shared component edits if
you have made independent changes. Other public page files are untouched.

MANAGEMENT PORTAL
The five replacement portal files are based on TNF_Opportunity_Hub.zip,
which extends v2.3. The new recognition-fields.js is also required.
Keep your existing config.js, portal.css and authentication assets.
No authentication, access controls, database permissions or SQL are changed.

Career publishing:
  Operations > Opportunities > new opportunity > category Career / job vacancy.
  Enter role type (permanent, part-time, internship or temporary),
  office/department, full description, eligibility, optional deadline in
  Seychelles time and approved application URL. The editor forces unpaid
  compensation. Save the draft and follow the current review/publish workflow.
  Published English career records appear on /careers/, not the Opportunity Hub.
  Past deadlines automatically remove listings; records with no deadline
  remain active until archived. An existing explicitly paid record is excluded.
  Where no application URL exists, the page provides a careers email enquiry.

Recognition publishing:
  Use the existing Partners CMS content kind and enter the approved public name.
  Enable public recognition only after obtaining documented permission.
  Select Volunteer, Donor, Sponsor or Institutional partner. Enter only approved
  public links and logo URLs. Publish in English. Uncheck consent and republish,
  or archive a listing, to withdraw recognition from the Get Involved overview.
  The new overview never renders a recognition record without explicit opt-in.
  Do not enter private or identifying information about minors into public CMS.
  Existing partner displays elsewhere retain their existing publishing workflow.

FORMS AND EMAILS
The volunteer, sponsorship/partnership and donation forms validate on the device
and prepare a mailto email draft, which visitors must send themselves.
No personal information is written to Supabase, automatically emailed or stored
by these forms. Applications for ages 13–17 require parent/legal guardian name,
contact email and consent; staff must independently verify the consent before
placement. Applicants under 13 cannot submit through the provided age selection.
No ID uploads or additional sensitive documents are requested.
Create/verify these aliases before launch:
  volunteering@tyler-nicholas-foundation.online
  partnerships@tyler-nicholas-foundation.online
  sponsorships@tyler-nicholas-foundation.online
  careers@tyler-nicholas-foundation.online
  donations@tyler-nicholas-foundation.online
Online payments are deliberately absent. Contributions are arranged in person
with the appropriate Foundation office. No payment details are collected.

The existing CMS published-content view serves career and recognition listings.
No new SQL is required if the existing CMS and Opportunity Hub are installed.
Native portal form submissions, private application review and status tracking
require a trusted server-side submission endpoint and appropriate privacy and
safeguarding checks. Do not enable public INSERT or expose a service-role key.
Verify each alias can receive email, publish a test listing, review permissions,
test consent and confirm rendering on desktop and mobile before deployment.
