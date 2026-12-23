# Analytics

Google Analytics 4, loaded in `src/app/layout.tsx` when `NEXT_PUBLIC_GA_ID` is set (production builds only, so `make dev` sends nothing).

<details><summary>Opting your own browser out</summary>

Visit `zkrasner.com/?notrack` once per browser and device. It sets `zk.notrack` in localStorage and Google's `ga-disable-<ID>` switch, so no hits are sent. `?track` turns it back on. GA4's internal traffic filter (by IP) is also active.

</details>

<details><summary>Events</summary>

Sent with `track()` from `src/lib/analytics.ts`, or for server components by adding `data-track="event_name"` to an element (picked up by `ClickTracker`).

| Event                     | When                                           | Parameters                    |
| ------------------------- | ---------------------------------------------- | ----------------------------- |
| `plover_click`            | the hero plover is clicked on the line         |                               |
| `location_click`          | "Ipswich, MA" is clicked                       | `plover`: `perched` or `away` |
| `email_click`             | the hero email icon                            |                               |
| `roadtrip_scrub`          | first move along the road trip, once per visit |                               |
| `roadtrip_progress`       | 25, 50, 75 and 100%, once each per visit       | `percent`                     |
| `roadtrip_flights_toggle` | the flights button                             | `show`                        |

Outbound links and file downloads come from GA4 enhanced measurement. Parameters only show in reports once registered as event-scoped custom dimensions (Admin → Custom definitions).

</details>

<details><summary>Reading the data from Claude Code</summary>

Google's read-only [`analytics-mcp`](https://github.com/googleanalytics/google-analytics-mcp) server, signed in as the `ga-reader` service account (`infra/terraform/iam.tf`). That account has no project roles; its only access is Viewer on the GA4 property. The owner (`TF_VAR_ga_reader_member`, the `GA_READER_MEMBER` secret in CI) may impersonate it, so there are no key files.

Its credentials live in their own gcloud config directory (`~/.config/gcloud-ga`), so signing in doesn't replace the default credentials Terraform uses.

</details>
