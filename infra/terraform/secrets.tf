# The token's secret *version* is added out-of-band via `make hardcover-token`.
# Deliberate exception to "no cloud changes via CLI": it is secret data, not
# infrastructure, and keeping it out of Terraform keeps it out of state.
resource "google_secret_manager_secret" "hardcover_token" {
  secret_id = "hardcover-api-token"

  replication {
    auto {}
  }

  depends_on = [google_project_service.apis["secretmanager.googleapis.com"]]
}

resource "google_secret_manager_secret_iam_member" "sync_hardcover" {
  secret_id = google_secret_manager_secret.hardcover_token.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.sync.email}"
}
