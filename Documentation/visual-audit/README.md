# Key2School Solutions redesign audit

## Deliverables

- [Homepage and dashboard before and after](comparison.jpg)
- [Full-page screenshots and automated check results](screenshots.zip)
- [Local setup and workflow walkthrough](../../README.md)

The archive includes desktop screenshots of all 44 original HTML entries and phone, tablet and desktop screenshots of all 17 remaining entries. The before layouts are from the original local commit. The after layouts were captured from the updated local project.

## Page and screen consolidation

The site now contains **eight public pages**, **eight admin screens** including sign-in, and a reusable **404** entry.

| Previous public entry | Current location |
| --- | --- |
| Our Team | About Us, including the founder profile |
| Testimonials and Clientele | About Us, when content is approved or verified |
| Training Details, Training Registration, Customized Training | Training, with shareable details and form drawers |
| Resource Categories, Resource Details, Request a Resource | School Resources, with category filtering, preview dialogs, and digital and physical requests |
| Job Details and Apply for a Job | School Jobs, with shareable details and application drawers |
| Submit Your CV and Hire School Staff | Tabs in School Jobs |
| Frequently Asked Questions | Contact Us |
| Privacy Policy and Terms and Conditions | Independently linkable sections of Legal Information |
| Access denied, server error and maintenance | Application-rendered system states |

| Previous admin entry | Current location |
| --- | --- |
| Training Registrations | Training Management, with registrations and attendance tabs |
| Categories | Resource Management and category actions in training and jobs |
| Candidates, Candidate Details and Recruitment | Jobs & Candidates, with candidate drawers and pipeline, interviews and placements tabs |
| Inquiries | Schools & Inquiries, plus Resource Requests in Resource Management |
| Reports | Relevant management modules, using scoped report views and exports |
| Users and Activity Logs | Settings |

## Visual and interaction changes

The original logo and the supplied profile drive the navy, ivory, and gold branding. The homepage uses an editorial photograph and a compact service directory. About Us brings the founder, mission, vision and values together. Services includes an expandable six-service catalogue, the consultancy timeline and an illustrative gallery. The mobile header groups navigation behind an accessible menu, and catalogue filters can be expanded as needed.

Subtle entrance and scroll reveals use CSS and Intersection Observer. Dialogs and drawers provide detail and form transitions. Forms, toasts, tab links and buttons provide short interaction feedback. Reduced-motion preferences disable nonessential movement. The admin redesign uses fewer charts and more compact navigation, with horizontally scrollable tables and accessible row actions.

The visual comparison surfaced an awkward four-line hero at tablet width and narrow admin columns that broke words inside cells. Tablet hero columns and typography were adjusted, and admin table columns now keep words readable with row actions visible while scrolling.

## Browser and workflow verification

- **Responsive layouts** — 153 Chrome page checks covered every remaining entry at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 pixels. The check reported zero horizontal page overflows, broken images or page and console errors.
- **Public workflows** — Chrome verified menu and filter changes, shareable details, training registration and custom training, resource previews and downloads, physical toolkit requests, CV submission, job applications, hiring requests, consultancy and creative inquiries, legal anchors, gallery keyboard controls, and normal and reduced motion.
- **Administration** — Chrome verified 114 admin tab and viewport combinations across phone, tablet and desktop. Representative actions included attendance marking, candidate drawers and recruitment changes, inquiry status edits, public content edits, CSV export, role-scoped reporting and demo reset.
- **Accessibility** — Automated WCAG checks found no violations on 17 desktop pages or six mobile views, including a public listing drawer and candidate drawer. Keyboard and reduced-motion checks covered representative interactions.
- **Data stability** — Ten Node tests passed, covering existing workflows, canonical route aliases and migration of an earlier browser workspace.

## Remaining limitations

The supplied profile contains the company logo and no founder portrait. The founder section displays a labeled placeholder. The creative gallery uses illustrative concepts and public testimonials and clientele are hidden until approved or verified.

Browser-local records, permissions and confirmations are simulated. The business WhatsApp link uses the supplied phone number. Delivery and account availability were outside the local test. Automated accessibility checks cover the tested pages and interactions. Browser results in this audit are from Chrome.
