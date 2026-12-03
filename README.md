# Key2School Solutions

Key2School Solutions is an educational consultancy demo for schools, educators and recruitment teams. The website uses the supplied company profile for the brand, founder, services and contact details. Programme schedules, trainers, vacancies, partner records and form submissions are fictional. Gallery images illustrate creative concepts.

## Run locally

From this folder, start a static server.

```sh
python3 -m http.server --bind 127.0.0.1 8765
```

Open [the public site](http://127.0.0.1:8765/) and [admin sign-in](http://127.0.0.1:8765/admin/login.html) in the same browser profile. Select **Demo Administrator** for full access or choose a restricted role to review its tabs. Sign-in is simulated and requires no password. The project has no build step and bundles its runtime assets locally.

You can open `index.html` directly. Use the HTTP server for reliable shared browser storage and full preview navigation.

## Pages and workflows

| Public page | Route | What to try |
| --- | --- | --- |
| Home | `index.html` | Explore the six services and open featured programmes, resources and jobs. |
| About Us | `about.html` | Read about Naveen Arif, the company purpose, values and approach. Testimonials and clientele appear after editorial approval or verification. |
| Our Services | `services.html` | Expand service details, follow the consultancy process and request a selected service.
| Gallery | `gallery.html` | View illustrative concepts and photos published from the admin gallery. |
| Training | `training.html` | Search or filter programmes, open a listing, register, or request customised school training. |
| School Resources | `resources.html` | Filter categories and formats, preview a resource, download a sample, or request a digital resource or physical toolkit. |
| School Jobs | `jobs.html` | Find jobs, submit a fictional application or CV, and request help hiring. |
| Contact Us | `contact.html` | Submit a general inquiry, a service request or a school partnership request. |
| Legal Information | `legal.html` | Open `#privacy` and `#terms` directly from the footer or forms. |

The site also retains `404.html`. Programme, resource and vacancy details use shareable URLs such as `training.html?programme=TR-001`, `resources.html?resource=RES-001` and `jobs.html?vacancy=JOB-001`. The query opens the relevant drawer or preview. A static host can use `404.html` for unknown paths.

The **eight admin screens**, including sign-in, are Login, Dashboard, Training Management, Resource Management, Jobs & Candidates, Schools & Inquiries, Website Content and Settings. Module tabs contain the former management screens and scoped reports.

- Submit a training registration and find it in **Training Management → Registrations**. Review attendance in the Attendance tab.
- Open a resource and verify its download in **Resource Management → Download Statistics**. Check requests in the Resource Requests tab.
- Use the [fictional sample CV](assets/sample-documents/sample-cv.pdf) to try an application. Find it in **Jobs & Candidates → Job Applications**. Use the candidate drawer to review the profile, schedule interviews or update its recruitment stage.
- Find general, consultancy, creative, staff recruitment and training inquiries in **Schools & Inquiries**.
- Edit public copy in **Website Content**, then open the corresponding public page at the same address. In **Website Content → Gallery → Add photo**, upload a JPG, PNG or WebP up to 8 MB, add a title and alt text, and publish. Photos are resized and stored in the current browser at that preview address.
- Use **Settings → Demo Data Management → Reset demo data** as Demo Administrator to restore the fictional records. Confirming reset replaces the current browser’s demo submissions and changes.

Use reserved addresses such as `name@example.com` for demo submissions. CV selection validates extension, browser MIME type and size, and the app records mock metadata only. Form confirmations are local. The official phone, email and WhatsApp links open their respective apps only when clicked. Each downloadable resource format uses a shared sample.

The profile update replaces the earlier fictional marketing defaults in existing browser storage. Registered records, existing application relationships, edited training listings, and local privacy and terms edits are retained.

## Project structure

- Root HTML contains the nine public pages and the reusable 404 page. `admin/` contains eight admin screens.
- `js/routes.js` defines canonical links and aliases within the app. `js/brand-content.js` holds profile content and `js/config.js` holds the logo reference and shared settings.
- `js/public-workflows.js`, `js/catalogues.js` and `js/validation.js` provide the public listing, detail and form flows. Admin scripts provide tabs, records, profiles and reports.
- `js/data-service.js` is the centralized local storage adapter. `js/demo-data.js` defines the sample records.
- `css/variables.css` contains the brand and spacing tokens. `css/editorial.css`, `css/workflows.css` and `css/motion.css` contain the public layout and motion styles.
- `assets/` contains local photography, gallery concepts, sample documents, licensed fonts and pinned scripts. See the [image sources](assets/images/SOURCES.md).
- [Visual audit](Documentation/visual-audit/README.md) records the page merges, browser checks, and before-and-after screenshots.

Run the data and routing regression tests with `node --test tests/*.test.cjs`.

## Future backend

The demo uses browser-local storage and simulated permissions. The [security guide](SECURITY.md), [proposed database schema](DATABASE-SCHEMA.md) and [future API contract](API-SPECIFICATION.md) describe production authentication, authorization, validation, private file handling and backend integration.
