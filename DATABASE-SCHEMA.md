# Key2School relational data model

This is the proposed PostgreSQL schema for the future backend. The table and constraint names describe the server design. The browser demo uses fictional records through its centralized service. [Demo data service](js/data-service.js)

## Conventions

Each table has a UUID primary key named `id` unless marked otherwise. Foreign keys reference the named table's primary key. Fields are required unless marked optional or subject to a stated lifecycle rule. Mutable records have `created_at` and `updated_at` timestamps and a change `version` for optimistic concurrency. Operational timestamps use `timestamptz` in UTC. Show them in the event's configured time zone, defaulting to Asia/Karachi for local operations. Store money in integer PKR minor units and validate nonnegative amounts and ordered ranges. Use bounded text and explicit enums or check constraints for lifecycle states.

Index foreign keys and query paths used by listings and reports. Use normalized email columns for uniqueness and matching, with application-level validation of the original display address. Use separate unique public slugs or reference numbers where shown. Restrict physical deletion of records referenced by operational history. Use archive timestamps for ordinary admin removal and controlled purge workflows for retention.

## Identity and authorization

| Table | Important fields and constraints |
| --- | --- |
| `users` | `display_name`, `email`, `email_normalized` (unique), `identity_subject` (unique), `status` (invited, active, deactivated), optional `last_sign_in_at`. The managed provider owns authenticators and MFA. |
| `roles` | `code` (unique), `name`, optional `description`. Seed Super Admin, HR Manager, Recruitment Officer, Training Manager, Resource Manager, and Content Editor. |
| `permissions` | `code` (unique), `module`, `action`. Unique `(module, action)`. |
| `user_roles` | `user_id → users`, `role_id → roles`, `granted_by_user_id → users`. Composite PK `(user_id, role_id)`. |
| `role_permissions` | `role_id → roles`, `permission_id → permissions`. Composite PK `(role_id, permission_id)`. |
| `school_assignments` | `user_id → users`, `school_id → schools`. Composite PK `(user_id, school_id)`. |
| `sessions` | `user_id → users`, `token_hash` (unique), `authenticated_at`, `last_seen_at`, `expires_at`, optional `revoked_at`. Only hashed opaque tokens are stored. |
| `idempotency_keys` | `scope_key`, `operation`, `request_key`, `request_hash`, optional `response_reference`, `expires_at`. Unique `(scope_key, operation, request_key)`. Store minimal replay data and expire it automatically. |

## Training and resources

| Table | Important fields and constraints |
| --- | --- |
| `categories` | `kind` (training, resource, job), `name`, `slug`, `is_active`. Unique `(kind, slug)` and `(id, kind)`. A composite foreign key from each content table can enforce the expected category kind. |
| `trainers` | `name`, `title`, `bio`, optional `image_asset_id → files`, optional `archived_at`. |
| `training_programs` | `category_id → categories`, `title`, `slug` (unique), `summary`, `description`, `objectives`, `outline`, `audience`, `eligibility`, `certification`, `fee_minor`, `publication_state`, optional `cover_file_id → files`. A program can have multiple scheduled offerings. |
| `training_program_trainers` | `program_id → training_programs`, `trainer_id → trainers`, `display_order`. Composite PK `(program_id, trainer_id)`. |
| `training_offerings` | `program_id → training_programs`, `mode` (online, physical, hybrid), `start_at`, `end_at`, `registration_deadline`, `time_zone`, `capacity`, `state`, optional `city`, optional `venue`. Require positive capacity, an end after the start, and a registration deadline no later than the start. A physical or hybrid offering needs a venue and city. |
| `training_registrations` | `offering_id → training_offerings`, `reference` (unique), `full_name`, `email`, `email_normalized`, `phone`, `institution`, `designation`, `city`, `qualification`, `experience_years`, optional `requirements`, `status`, `attendance_status`, `terms_version`, `privacy_version`, `consented_at`. One active registration per normalized email and offering. |
| `resources` | `category_id → categories`, `file_id → files`, optional `preview_file_id → files`, optional `thumbnail_file_id → files`, `title`, `slug` (unique), `summary`, `description`, `access_level` (free, premium), `publication_state`, optional `published_at`. File type and size come from the verified file record. |
| `resource_entitlements` | `resource_id → resources`, `user_id → users`, `starts_at`, optional `expires_at`, optional `revoked_at`. PK `(resource_id, user_id)` for initial entitlement design. A premium label and access authorization are separate fields. |
| `resource_downloads` | `resource_id → resources`, `request_id` (unique), optional `user_id → users`, `occurred_at`. Record each authorized download delivery issued, so retries can reuse a request ID. |

## Schools and recruitment

| Table | Important fields and constraints |
| --- | --- |
| `schools` | `name`, `slug` (unique), `city`, optional `address`, optional `website_url`, optional `logo_file_id → files`, `partnership_status`, optional `archived_at`. |
| `school_contacts` | `school_id → schools`, `name`, `designation`, `email`, `phone`, `is_primary`. At most one primary contact per school. |
| `school_notes` | `school_id → schools`, `author_user_id → users`, `body`. Internal access only. |
| `jobs` | `school_id → schools`, `category_id → categories`, optional `recruitment_request_id → recruitment_requests`, `reference` and `slug` (unique), `title`, `city`, `employment_type`, `qualification`, `minimum_experience_years`, optional `salary_min_minor`, optional `salary_max_minor`, `description`, `responsibilities`, optional `benefits`, `publication_state`, `application_deadline`, optional `published_at`, optional `closed_at`. |
| `candidates` | `reference` (unique), `full_name`, `email`, `email_normalized` (unique for active profiles), `phone`, `city`, `qualification`, `experience_years`, optional `current_designation`, `preferred_position`, optional `specialization`, optional `preferred_city`, optional `employment_preference`, optional `expected_salary_minor`, optional `archived_at`. Treat identity and contact fields as private. |
| `applications` | `candidate_id → candidates`, optional `job_id → jobs` for the general CV pool, `cv_file_id → files`, optional `assigned_user_id → users`, `reference` (unique), `email_normalized_at_submission`, optional `cover_letter`, `stage`, `privacy_version`, `consented_at`, optional `archived_at`. Unique `(job_id, candidate_id)` and `(job_id, email_normalized_at_submission)` for applications with a job. |
| `application_status_history` | `application_id → applications`, optional `actor_user_id → users` for automated or initial events, optional `previous_stage`, `new_stage`, optional `reason`, `occurred_at`. Append on submission and every stage change. |
| `candidate_notes` | `candidate_id → candidates`, optional `application_id → applications`, `author_user_id → users`, `body`. If an application is set, it must belong to the candidate. |
| `interviews` | `application_id → applications`, `scheduler_user_id → users`, `starts_at`, `ends_at`, `mode`, optional `location`, `status`. Require an end after the start. |
| `school_referrals` | `application_id → applications`, `school_id → schools`, `referred_by_user_id → users`, `referred_at`, `status`. Unique `(application_id, school_id)`. |
| `placements` | `application_id → applications` (unique), `referral_id → school_referrals`, `position`, `start_date`, optional `salary_minor`, `status`. Enforce that the referral belongs to the application. |

A candidate can have multiple applications. Move the application through New Application, Under Review, Shortlisted, Interview Scheduled, Interviewed, Referred to School, Selected, Hired, Rejected, or Withdrawn. Derive candidate-level summaries from applications and placements. Record school referrals and placements separately so reports preserve the relationship to the hiring institution.

## Inquiries, content, files, and audit

| Table | Important fields and constraints |
| --- | --- |
| `inquiries` | `reference` (unique), `kind` (general, training, resource, recruitment, partnership), optional `school_id → schools`, `contact_name`, `email`, optional `phone`, `subject`, `message`, `priority`, `status`, optional `assignee_user_id → users`. Status uses New, In Progress, Responded, Resolved, or Closed. |
| `training_requests` | `inquiry_id → inquiries` (PK), `institution_name`, `topic`, `participant_count` (positive), `mode`, optional `preferred_date`, optional `requirements`. |
| `resource_requests` | `inquiry_id → inquiries` (PK), optional `category_id → categories`, `resource_title`, optional `preferred_format`, optional `requirements`. |
| `recruitment_requests` | `inquiry_id → inquiries` (PK and referenced key for jobs), `school_name`, `city`, `designation`, `position`, `vacancy_count` (positive), `qualification`, `experience_years`, optional `salary_min_minor`, optional `salary_max_minor`, `employment_type`, `job_description`, optional `expected_joining_date`, optional `requirements`. |
| `newsletter_subscriptions` | `email`, `email_normalized` (unique), `status`, `consented_at`, optional `confirmed_at`, optional `unsubscribed_at`. |
| `inquiry_notes` | `inquiry_id → inquiries`, `author_user_id → users`, `body`. Require request subtype records to match the parent inquiry kind. |
| `content_items` | `section_key` (unique), `title`, `publication_state`, optional `published_revision_id → content_revisions`. Includes hero, company, mission, services, team, clientele, statistics, FAQs, contact, social links, footer, privacy, and terms. |
| `content_revisions` | `content_item_id → content_items`, `revision_number`, `body_json`, `edited_by_user_id → users`, optional `published_at`. Unique `(content_item_id, revision_number)`. A published revision must belong to its content item. Validate payload shape per section. |
| `testimonials` | `name`, `role_title`, `institution_name`, `quote`, `display_order`, `publication_state`, optional `published_at`. |
| `settings` | `key` (unique), `value_json`, `changed_by_user_id → users`. Validate value per key. Keep secrets in the secret manager. |
| `files` | `private_object_key` (unique), `original_display_name`, `media_type`, `size_bytes` (positive), `sha256`, `purpose`, `scan_status` (pending, clean, rejected, error), optional `uploaded_by_user_id → users`, optional `purged_at`. Use private object storage for file contents. CVs have a separate purpose and require a clean scan for staff downloads. |
| `audit_events` | `occurred_at`, optional `actor_user_id → users`, `action`, `object_type`, `object_id`, `outcome`, `request_id`, optional `metadata_json`. Append-only. The polymorphic object ID preserves history after deletion. Exclude raw PII, secrets, and file content from metadata. |

Use a database transaction for registrations and seat availability, locking the offering when registering or releasing capacity. Use unique constraints for duplicate application protection even when requests race. Link an application to its candidate, file, and initial status event atomically once a submission record is created. Apply status, placement, and audit updates atomically. Compute dashboard totals and report aggregates from scoped operational records and audit events. Index training offerings by program and start date, listings by publication state and publication date, applications by job and stage, and history and downloads by timestamp. Use retention jobs to remove expired private objects and identifiers while protecting the audit trail.

The [API contract](API-SPECIFICATION.md) describes the transition from browser data to the production service. The [security requirements](SECURITY.md) cover verification and release controls.
