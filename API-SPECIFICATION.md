# Key2School future REST API

This contract describes the proposed server implementation. The static demo's centralized service exposes `list` and `get` for reads, `save` and `remove` for admin writes, and dedicated methods such as `register`, `apply`, `inquiry`, and `download`. A future adapter can preserve these domain operations. Make reads asynchronous when switching to REST and handle loading, error, and retry states at the UI boundary. Replace the demo session and permissions with server authentication and authorization during that transition.

## Conventions

- Base path `/api/v1`. Use UTF-8 JSON, camelCase properties, ISO 8601 timestamps with offsets, and integer amounts in PKR minor units. Use UUIDs in admin routes and slugs in public catalog routes. Public references are receipt identifiers only.
- Single-item responses use `{"data": {...}}`. Collections also return `pagination` with `page`, `pageSize`, and `total`. Support `page`, `pageSize` (maximum 100), `q`, and allowlisted `sort` and filter parameters where applicable. Use a stable ID tie-breaker. Publish a restricted list of supported sort and filter fields for each resource, and validate date ranges and filter bounds.
- Return `200` for reads and updates, `201` with a `Location` header for addressable creates, `202` when accepting work for processing, and `204` for successful no-body operations. Use `400` for malformed requests, `401` for required authentication, `403` for unauthorized operations, `404` for unavailable or deliberately undisclosed objects, `409` for business conflicts, `412` for stale writes, `413` for size limits, `415` for unsupported media types, `422` for invalid fields, and `429` with `Retry-After` for throttling. Server errors use a generic message and request ID.
- Use `If-Match` with the entity tag sent by admin read operations for updates and deletes. Sensitive decisions such as status changes, interview scheduling, and placement creation require transactional writes, scoped authorization checks, and audit events.
- Public registration, application, inquiry, and download requests accept an `Idempotency-Key` header. Replaying the same key with the same request returns the original result within the retry window. A different request under the same key returns a conflict. Store minimal replay metadata and also enforce duplicate and capacity rules at the database.
- The server validates typed field lengths, values and state transitions. Admin create and patch requests use the writable fields on the relevant record in [the data model](DATABASE-SCHEMA.md), expressed in camelCase. The server assigns IDs, timestamps, ownership, audit actors, and computed fields. Reject unknown and server-managed fields in request bodies. Responses include only authorized fields.

### Example list and error

```json
{
  "data": [
    {
      "slug": "classroom-assessment",
      "title": "Classroom Assessment",
      "category": "Assessment and Evaluation",
      "nextStartAt": "2027-03-18T10:00:00+05:00",
      "feeMinor": 850000
    }
  ],
  "pagination": { "page": 1, "pageSize": 20, "total": 1 }
}
```

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Check the highlighted fields.",
    "fields": { "email": "Enter a valid email address." },
    "requestId": "req_o9fh3"
  }
}
```

## Authentication

Run the public and admin API on the same origin as the site. Production admin sign-in uses the configured identity provider with MFA. The server verifies the authentication result and issues an opaque session cookie with Secure, HttpOnly, SameSite and Path attributes. Authenticated browser mutations also require the session-bound `X-CSRF-Token` and an allowed Origin. Use an allowlisted return path for sign-in. Personal data, session responses and private file endpoints use `Cache-Control: no-store`.

| Method and path | Authentication | Request and response |
| --- | --- | --- |
| `GET /auth/login` | Public | Starts sign-in with the identity provider. Returns a redirect and establishes the short-lived sign-in transaction. |
| `GET /auth/callback` | Provider sign-in transaction | Verifies the callback and MFA, establishes the admin session and redirects to the admin portal. |
| `GET /auth/session` | Session | Returns the current user, effective role and permission codes, and CSRF token. |
| `POST /auth/logout` | Session and CSRF | Invalidates the server session and expires the cookie. Returns `204`. |

## Public routes

Published catalog data and public forms are available without an admin session. Apply request-size limits, rate limits and abuse checks. Resource downloads with access restrictions also require an authenticated identity and valid entitlement. Provision the resource consumer identity flow before enabling premium downloads. Staff and user identifiers, private notes, candidate records, and unpublished content are excluded from public responses.

| Method and path | Request | Response |
| --- | --- | --- |
| `GET /training-programs` | Filters for category, city, mode and start date range. | Published program summaries and the next public offering. |
| `GET /training-programs/{slug}` | Program slug. | Details, public trainers, scheduled offerings, capacity availability and registration state. |
| `POST /training-registrations` | JSON with `offeringId`, `fullName`, `email`, `phone`, `institution`, `designation`, `city`, `qualification`, `experienceYears`, optional `requirements`, and `consent` with `accepted`, `privacyVersion`, and `termsVersion`. | `201` with the registration reference and status. The server records acknowledgement time and checks capacity, deadline and existing registration in the transaction. |
| `GET /resources` | Filters for category, file format and access level. | Published resource summaries, metadata and download counts. |
| `GET /resources/{slug}` | Resource slug. | Details, public preview when available, and related resources. |
| `POST /resources/{slug}/downloads` | Empty JSON object. | `200` with `downloadUrl` and `expiresAt` after access checks and issuance of a recorded delivery. Restricted resources require entitlement. |
| `GET /jobs` | Filters for category, city, experience, qualification, employment type and salary range. | Published vacancies, with open or closed status derived from the deadline and explicit closure. |
| `GET /jobs/{slug}` | Job slug. | Public vacancy and school details, application state, and related jobs. |
| `POST /applications` | Multipart form data with an `application` JSON part and a `cv` PDF part up to 5 MB (5,242,880 bytes). Use optional `jobSlug` to distinguish a general CV from a job application. | `202` with an application reference and `pendingReview` receipt status. A duplicate email and job combination or a closed vacancy returns `409`. Staff download requires a clean scan. |
| `POST /inquiries` | JSON with `kind`, `contactName`, `email`, optional `phone`, `subject`, `message`, and optional subtype `details`. | `201` with inquiry reference and status. The server routes the inquiry by kind. |
| `POST /newsletter-subscriptions` | JSON with `email` and explicit newsletter consent. | `202` with a generic confirmation message. Send production updates after address confirmation. |
| `GET /content/{sectionKey}` | Public section key. | Current published content revision and version. |
| `GET /testimonials` | Pagination and allowlisted sort. | Published testimonials. |
| `GET /categories` | `kind` (training, resource, or job). | Active categories for the requested kind. |

The application JSON includes `fullName`, `email`, `phone`, `city`, `qualification`, `experienceYears`, `preferredPosition`, and consent with `accepted` and `privacyVersion`. Optional profile fields are `currentDesignation`, `specialization`, `preferredCity`, `employmentPreference`, `expectedSalaryMinor`, and `coverLetter`. Store the file in quarantine and verify it before staff access. A matching email can link submission history internally. An unauthenticated form cannot change an existing candidate's private profile or retrieve previous submissions.

Inquiry kinds are general, training, resource, recruitment, and partnership. Training details include `institutionName`, `topic`, `participantCount`, `mode`, optional `preferredDate` and `requirements`. Resource details include `resourceTitle`, optional `categoryId`, `preferredFormat`, and `requirements`. Recruitment details include `schoolName`, `city`, `designation`, `position`, `vacancyCount`, `qualification`, `experienceYears`, `employmentType`, `jobDescription`, optional salary bounds, optional `expectedJoiningDate`, and optional `requirements`. General and partnership inquiries use the shared fields, and partnership details may include `schoolName` and `city`.

### Example registration

```json
{
  "offeringId": "e00d9f72-651c-43ef-8088-9be9836a24df",
  "fullName": "Aqsa Example",
  "email": "aqsa@example.test",
  "phone": "+923000000000",
  "institution": "Example Learning School",
  "designation": "Teacher",
  "city": "Lahore",
  "qualification": "B.Ed.",
  "experienceYears": 4,
  "consent": {
    "accepted": true,
    "privacyVersion": "2027-01",
    "termsVersion": "2027-01"
  }
}
```

```json
{
  "data": { "reference": "TRN-8K9H7D", "status": "confirmed" }
}
```

## Admin routes and permissions

All paths in this section start with `/admin` under the base path. Every listed role needs the corresponding permission for the operation and access to the requested record. A Recruitment Officer is scoped to assigned schools and cases. Training and resource teams see inquiries for their respective domains. Returns of candidate details, private downloads, role changes, and exports are audited and require explicit grants.

A **CRUD** route group supports `GET` and `POST` at the collection path, and `GET`, `PATCH`, and `DELETE` at the collection path plus `/{id}`. Deletes archive managed business records by default. Mutations validate writable fields, report current entity versions and return conflict or stale-write errors as appropriate.

| Method and path | Default access | Request or response details |
| --- | --- | --- |
| `GET /dashboard` | Any admin role | Return only metrics and recent items visible to that role and scope. |
| CRUD `/training-programs`, `/training-offerings`, `/trainers` | Training Manager, Super Admin | Manage program, schedule, capacity, publication state, and trainer assignments. |
| `GET /training-registrations`, `GET /training-registrations/{id}`, `PATCH /training-registrations/{id}` | Training Manager, Super Admin | Details and status or attendance updates. Filter by program, offering, status and date. |
| CRUD `/resources`, `GET /resource-downloads` | Resource Manager, Super Admin | Manage documents and published records. List scoped downloads by resource and date. |
| `POST /resource-files`, `GET /resource-files/{id}` | Resource Manager, Super Admin | Upload a supported document format using multipart form data and read scan metadata. Only clean files may be published. |
| CRUD `/categories` | Training Manager, Resource Manager, HR Manager, Super Admin | Restrict create, edit, list and archive operations to the role's permitted category kinds. |
| CRUD `/jobs` | HR Manager, Super Admin. Recruitment Officer with assigned-school read access and explicit edit grants. | Manage school vacancies, close or publish jobs, and read scoped metadata. |
| `POST /training-programs/{id}/duplicate`, `POST /jobs/{id}/duplicate` | Same create permission as the source domain, plus source read permission | Empty JSON object. Return the new draft, with a fresh slug and reference where applicable. Registrations and applications are excluded from the copy. |
| `GET /candidates`, `GET /candidates/{id}`, `PATCH /candidates/{id}`, `DELETE /candidates/{id}` | HR Manager, Recruitment Officer, Super Admin | List scoped candidate profiles and update allowed fields. Archive requires an explicit grant. |
| `GET /applications`, `GET /applications/{id}`, `PATCH /applications/{id}` | HR Manager, Recruitment Officer, Super Admin | Filter by candidate, vacancy, school, stage or date. Update stage, reason, or case assignment within the role's scope and grants. Return the updated case and record history. |
| `GET /applications/{id}/history`, `GET /applications/{id}/cv-download` | HR Manager, Recruitment Officer, Super Admin | Read stage history or authorize a private attachment download for a clean CV. |
| `POST /candidates/{id}/notes`, `POST /applications/{id}/interviews`, `POST /applications/{id}/referrals`, `POST /applications/{id}/placement` | HR Manager, Recruitment Officer, Super Admin where granted | Accept note text, a scheduled time and mode, a school ID, or a placement with referral ID and start date. Return the created record. |
| CRUD `/schools`, `GET /schools/{id}/activity`, `POST /schools/{id}/notes`, CRUD `/schools/{id}/contacts` | HR Manager, Super Admin. Recruitment Officer with assigned-school access and explicit edit grants. | Manage the school profile, partnership, and contacts. Return activity the caller is permitted to see. |
| `GET /inquiries`, `GET /inquiries/{id}`, `PATCH /inquiries/{id}`, `POST /inquiries/{id}/notes`, `GET /recruitment-requests` | HR Manager, Recruitment Officer, Training Manager, Resource Manager, Super Admin | Filter by kind, date, priority and status. Read and update allowed cases and add internal notes. Recruitment requests require an HR or recruitment grant. |
| `GET /content`, `GET /content/{sectionKey}`, `PATCH /content/{sectionKey}`, `POST /content/{sectionKey}/revisions/{revisionId}/publish`, CRUD `/testimonials` | Content Editor, Super Admin | Read and save content revisions, change the published revision, and manage testimonial records. |
| `GET /reports/{key}`, `GET /reports/{key}/export` | Report-specific permission and record scope | Date range and applicable filters. Return metrics and row data or stream CSV with spreadsheet formula protection. |
| `GET /users`, `POST /users`, `GET /users/{id}`, `PATCH /users/{id}`, `PUT /users/{id}/roles` | Super Admin | Invite, edit, or deactivate a user. Replace role assignments using `roleIds`. Sensitive changes require recent MFA and revoke affected sessions. |
| `GET /roles`, `GET /permissions`, `PUT /roles/{id}/permissions`, `GET /audit-events` | Super Admin | Read permission definitions and replace a role's grants using `permissionIds`. Audit search supports actor, action, outcome and date filters. |
| `GET /settings`, `PATCH /settings/{key}`, `PATCH /account` | Super Admin for settings. Any active admin for own account. | Accept key-specific validated settings or allowed profile fields. Manage authenticators through the identity provider. |

Report keys are `recruitment-summary`, `candidate-registration`, `job-vacancies`, `placements`, `training-registration`, `training-attendance`, `school-partnerships`, `resource-downloads`, `inquiry-summary`, and `monthly-activity`. `from` is inclusive and `to` is exclusive. Dashboard totals, drill-downs, exports, and print views apply identical permissions and date filters. CSV exports use only fields needed for the report and return an attachment response.

The production API excludes the demo reset operation. Keep fixture reset in test environments. See the [production security requirements](SECURITY.md) for session, retention, and verification controls.
