# Status Site — Intent

This document is the source of truth for what this project does and why. **Every
significant change to functionality must be reflected here.** If the code and this
document disagree, that's a bug in one of them.

## Purpose

A simple, self-hosted status page (modeled on Atlassian Statuspage) for communicating
service health to users and recording the history of disruptions. It runs entirely as
a single Cloudflare Worker, developed locally with `wrangler`, with all data persisted
in Cloudflare D1.

## Functional requirements

### 1. Public status page (`/`)

- Shows an overall status banner derived from the worst current component status:
  - All Operational, Degraded Performance, Partial Outage, Major Outage, Under Maintenance.
- Lists every **component** (e.g. "API", "Website", "Dashboard") with its current status.
- Lists **active (unresolved) incidents**, most recent first, each showing title,
  impact, current status, and affected components.
- Lists **recently resolved incidents** (a bounded number) so visitors can see recent
  history without leaving the page.

### 2. Incident detail page (`/incidents/:id`)

- Shows the incident title, impact, current status, and affected components.
- Shows the full **update timeline**, newest update first. Each update has a status
  (investigating / identified / monitoring / resolved), a message body, and a timestamp.

### 3. Incident history (`/history`)

- Paginated list of past incidents (resolved and active), for browsing beyond the
  bounded "recent" list on the home page.

### 4. Management view (`/admin/*`)

Used by staff to operate the status page. **No authentication is implemented in this
codebase** — see "Access control" below.

- `/admin` — dashboard: every component with a quick control to change its status, plus
  a list of incidents (active and resolved) and a link to create a new incident.
- `/admin/incidents/new` — form to create an incident: title, impact, initial status,
  initial update message, and which components it affects. For each affected
  component, staff also choose the status that component should show while the
  incident is active. Creating an incident creates its first `incident_update` row,
  links the selected components, and applies the chosen status to each of them.
- `/admin/incidents/:id` — form to post a new update on an existing incident: new
  status, new impact, message, and the current set of affected components (each with
  the status it should show). Posting an update replaces the incident's impact and its
  affected-component links with whatever the form submits, and applies the chosen
  status to each checked component — same semantics as creating an incident. Setting
  status to `resolved` stamps `resolved_at` on the incident. Also shows the incident's
  existing timeline. Unchecking a component only removes it from the incident; it does
  **not** revert that component's status — staff do that from `/admin` once the
  incident is resolved (a component can be affected by more than one active incident,
  so status reverts aren't automatic).
- Component status changes are also posted directly from `/admin`, independent of any
  incident.
- `/admin/components/:id/edit` — edit a component's name/description, or delete it.
  Deleting a component removes it from the status page and from any past incidents'
  "affected components" list (the incidents themselves and their update timelines are
  unaffected); there is no undo.

All management actions are plain HTML forms (POST + redirect), no client-side JS
required.

## Non-goals (for now)

- **Access control.** The management view will be restricted using **Cloudflare
  Access** at the network/edge layer once deployed. This is explicitly out of scope
  for this codebase — `/admin/*` has no app-level auth.
- Scheduled maintenance windows (a common Statuspage feature) — not implemented.
- Email/SMS/webhook subscriber notifications — not implemented.
- Multi-tenant / multi-organization support — this is a single status page.

## Data model

Persisted in **Cloudflare D1** (SQLite). See `migrations/0001_init.sql` for the exact
schema.

- **components** — `id`, `name`, `description`, `status`, `position` (display order),
  `created_at`, `updated_at`.
- **incidents** — `id`, `title`, `status`, `impact`, `created_at`, `updated_at`,
  `resolved_at` (nullable).
- **incident_updates** — `id`, `incident_id`, `status`, `body`, `created_at`. One row
  per posted update; the most recent row's `status` is the incident's current status.
- **incident_components** — join table linking incidents to the components they affect.

### Enums

- **Component status:** `operational`, `degraded_performance`, `partial_outage`,
  `major_outage`, `under_maintenance`.
- **Incident status:** `investigating`, `identified`, `monitoring`, `resolved`.
- **Incident impact:** `none`, `minor`, `major`, `critical`.

### Overall status derivation

The banner on `/` reflects the *worst* status among all components (see
`src/status.ts`):

`major_outage` > `partial_outage` > `degraded_performance` > `under_maintenance` > `operational`

## Tech stack

- **Runtime:** Cloudflare Workers.
- **Framework:** [Hono](https://hono.dev), with Hono's built-in JSX for server-rendered
  HTML. No client-side framework or build pipeline.
- **Storage:** Cloudflare D1 (SQLite), bound as `DB` in `wrangler.toml`.
- **Local dev:** `wrangler dev`, backed by a local D1 instance (Miniflare).

## Access control (future work, not implemented here)

Once deployed, `/admin/*` routes will be placed behind a **Cloudflare Access**
application so only authorized staff can reach the management view. This requires no
application code changes — it's configured at the Cloudflare dashboard / Access policy
level and is intentionally not addressed in this repository.

## Local development

See `README.md` for exact commands. Summary:

1. `npm install`
2. `wrangler d1 create status_site`, paste the returned `database_id` into `wrangler.toml`.
3. `npm run migrate:local` — applies schema + seed data to the local D1 instance.
4. `npm run dev` — starts `wrangler dev` at `http://localhost:8787`.

## Change log

Record notable changes here as they land.

- **2026-07-15** — Initial version: public status page, incident detail, incident
  history, and unauthenticated management view, backed by D1.
- **2026-07-15** — Added component management: edit name/description and delete, via
  `/admin/components/:id/edit`.
- **2026-07-15** — The incident update form (`/admin/incidents/:id`) can now also
  change impact and the set of affected components (with per-component status), not
  just status + message.
