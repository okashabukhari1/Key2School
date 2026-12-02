# Key2School

Key2School is a buildless education consultancy demo for Pakistan-based schools, educators and recruitment teams. It includes 23 public pages, four utility pages, and 17 administration screens. All people, schools, records, contact details and outcomes in the demo are fictional.

## Open the demo

Open [index.html](index.html) in your browser, or run this command from the project root.

```sh
python3 -m http.server --bind 127.0.0.1 8000
```

Visit [the homepage](http://localhost:8000/) and [the admin sign-in](http://localhost:8000/admin/login.html). The public footer also links to the demo admin. The recommended **Demo Administrator** account grants access to every module. Select another seeded account to review its module permissions. No credentials are required.

The site runs offline with locally bundled assets and dependencies. Browser-local edits are scoped to the preview address and browser profile. Use the same address and profile for the public and admin walkthrough. Direct file navigation uses the homepage entry point for consistent browser storage. If your browser blocks file-based storage, use the local HTTP server.

## Walk through the demo

| Area | What to try |
| --- | --- |
| Public site | Explore the service pages, browse resource categories, advance the testimonial carousel, expand an FAQ, and submit a fictional contact or newsletter form. |
| Training | Filter by category, city, delivery mode and date. Open a program with seats, submit a demo registration, then open Admin → Registrations to locate the reference, mark attendance, export, or print. Try a closed or fully booked program. Use Admin → Training to manage programs, trainers and publication. |
| Resources | Filter and sort the library, preview a record, download the supplied PDF, DOCX, XLSX or PPTX sample, then inspect Admin → Resource Library → Download Activity. Submit a custom request and open the Resource Requests tab. Every listing of a format shares that format’s single sample file. |
| Jobs and school hiring | Filter vacancies, switch grid/list views, paginate and open a job. Download the supplied PDF from the application form and select it with fictional details. Reuse the same email for the same vacancy to check duplicate protection. Submit a standalone CV or a school staffing request. |
| Candidates and recruitment | Search/filter the candidate database, customize visible columns, export a selection, or change stages in bulk. Open a profile to review the mock CV, add a note, schedule an interview or refer the candidate to a school. Drag a candidate between stages or use the accessible Move button, then review the changed analytics. |
| Schools and inquiries | Update a partner school, view affiliated vacancies, requests, referrals and placements, then print its profile. Open an inquiry to review the submitted fields, add a note, change priority or status, and inspect the history. |
| Website content | Update the hero, company information, team, service descriptions, client schools, impact figures, testimonials, FAQs, contact links, footer or legal text. Open the matching public page at the same preview address. |
| Reports and activity | Choose a report and date range, export CSV or open the browser print dialog. Review the dashboard charts and their data tables, notifications and audit records. |
| Users and settings | Add a fictional user, assign a role, edit a role’s module access or deactivate a user. Use the account menu to switch sessions. Toggle maintenance mode, then verify the public maintenance screen. |

Use reserved email domains such as `example.com` or `school.test` on forms. Use the [fictional sample CV](assets/sample-documents/sample-cv.pdf) for recruitment workflows. Files are checked for extension, MIME type and size, and only mock metadata is retained. Email confirmation is simulated. Contact links may open a separate app if you choose to follow them.

To restore the seed records, sign in as **Super Admin**, go to **Settings → Reset demo data**, and confirm. This clears local demo submissions and edits on the current preview address.

## Project structure

The root and `admin/` directories contain HTML entry points. Shared design tokens and styles live in `css/`. Browser scripts in `js/` handle configuration, rendering, validation, catalogues, administration and reporting. `demo-data.js` supplies the sample records and `data-service.js` is the single browser storage adapter. Image provenance is listed in [assets/images/SOURCES.md](assets/images/SOURCES.md).

Run the data-service tests from the root with `node --test tests/data-service.test.cjs`.

## Production integration

The browser adapter exposes reads and asynchronous mutations. When upgrading to a backend, migrate reads to asynchronous queries as well, update view loading and error handling, and implement transactional constraints and permissions on the server. Follow the [proposed database schema](DATABASE-SCHEMA.md), [future API contract](API-SPECIFICATION.md) and [production security requirements](SECURITY.md). Keep preview deployments private where available. The demo pages also carry `noindex, nofollow` metadata.
