# Bookshelf Backend

Nightly pipeline that syncs read books from the Hardcover GraphQL API into a GCS bucket, served to the frontend via a Cloud Function API.

## Architecture

```
Cloud Scheduler (3 AM ET) → Sync Cloud Function → GCS bucket (books.json)
                                                          ↑
Bookshelf page (client fetch) → Read Cloud Function ──────┘
```

- Source is the Hardcover GraphQL API. Re-reads are native (one entry per finished read), so there is no overrides file.
- Secret Manager secret `hardcover-api-token` is injected into the sync function as `HARDCOVER_TOKEN`. `HARDCOVER_USER_ID` comes from Terraform var `hardcover_user_id` (default 217667).
- A log-based alert emails `alert_email` on "Sync failed" log entries and Cloud Scheduler errors.

All infrastructure is managed via Terraform in `infra/terraform/`.

## GCP Project Setup

<details>
<summary>One-time bootstrap (manual)</summary>

1. Create a GCP project and enable billing
2. Create a GCS bucket for Terraform state: `gsutil mb gs://zkrasner-tf-state`
3. Set up Workload Identity Federation for GitHub Actions ([guide](https://github.com/google-github-actions/auth#workload-identity-federation))
4. Add GitHub secrets:
   - `GCP_PROJECT_ID` — your project ID
   - `GCP_WORKLOAD_IDENTITY_PROVIDER` — WIF provider resource name
   - `GCP_SERVICE_ACCOUNT` — service account email for CI/CD
   - `ALERT_EMAIL` — address for sync failure alerts
5. Grant the CI deploy service account `roles/secretmanager.admin`, `roles/monitoring.editor`, and `roles/logging.configWriter`, manually like its existing roles (log-based alert policies need `logging.notificationRules.create`)
6. Run `make tf-init` then `make tf-apply` locally (needs `TF_VAR_project_id`, `TF_VAR_alert_email` and `TF_VAR_ga_reader_member`) to create the secret
7. Run `make hardcover-token` to create the first secret version BEFORE the function deploy (the function pins version `latest`)

</details>

## Commands

| Command                              | Description                                                                                                 |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `make test`                          | Run all tests                                                                                               |
| `make test-single FILE=... NAME=...` | Run a single test                                                                                           |
| `make fn-build`                      | Build both Cloud Function zips                                                                              |
| `make fn-build-sync`                 | Build sync function only                                                                                    |
| `make fn-build-read`                 | Build read function only                                                                                    |
| `make hardcover-token`               | Add a new Hardcover token secret version (prompts without echo)                                             |
| `make sync-books`                    | Dry-run sync locally; `WRITE=1` writes to the prod bucket. Reads the token from Secret Manager              |
| `make tf-init`                       | Initialize Terraform                                                                                        |
| `make tf-plan`                       | Preview infrastructure changes (needs `TF_VAR_project_id`, `TF_VAR_alert_email`, `TF_VAR_ga_reader_member`) |
| `make tf-apply`                      | Apply infrastructure changes (same env vars)                                                                |

## Covers

Covers for the books read before the Hardcover migration are frozen as copies of the preferred Goodreads images in `public/covers/<id>.jpg`; `books.json` points to them as `/covers/<id>.jpg`. Books added since use the Hardcover cover.

To freeze another cover, add `public/covers/<id>.jpg` and the id to `FROZEN_COVER_IDS` in `infra/functions/shared/frozen-covers.ts`. The id is the Hardcover **book** id (not the edition or user_book id). A test checks that ids and files match.

## Token Rotation

1. Create a new token in Hardcover
2. Run `make hardcover-token`
3. The next cold start picks up `latest`
4. Disable the old version in Secret Manager

Hardcover's API is in beta and may reset tokens without notice; the alert covers that.

## Local Development

1. Copy `.env.local.example` to `.env.local`
2. Set `NEXT_PUBLIC_BOOKS_API_URL=http://localhost:8080` (or point to deployed function URL)
3. Run `make dev`

## Environment Variables

### Cloud Functions

- `BUCKET_NAME` — GCS bucket name (set by Terraform)
- `ALLOWED_ORIGINS` — comma-separated CORS origins (set by Terraform)
- `HARDCOVER_TOKEN` — from Secret Manager (sync only)
- `HARDCOVER_USER_ID` — Hardcover user id (sync only, set by Terraform)

### Frontend

- `NEXT_PUBLIC_BOOKS_API_URL` — read function URL (set in `.env.production`)
