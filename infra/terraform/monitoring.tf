resource "google_monitoring_notification_channel" "email" {
  display_name = "Bookshelf sync alerts"
  type         = "email"

  labels = {
    email_address = var.alert_email
  }

  depends_on = [google_project_service.apis["monitoring.googleapis.com"]]
}

resource "google_monitoring_alert_policy" "sync_failed" {
  display_name = "Bookshelf sync failed"
  combiner     = "OR"

  conditions {
    display_name = "Sync failed log entry"

    condition_matched_log {
      # The first clause matches console.error("Sync failed:") in infra/functions/sync/index.ts; keep in sync.
      # The second catches scheduler-reported failures (failed instance start, missing secret).
      filter = "(resource.type=\"cloud_run_revision\" AND resource.labels.service_name=\"bookshelf-sync\" AND textPayload:\"Sync failed\") OR (resource.type=\"cloud_scheduler_job\" AND resource.labels.job_id=\"bookshelf-sync-nightly\" AND severity>=ERROR)"
    }
  }

  alert_strategy {
    notification_rate_limit {
      period = "86400s"
    }
    auto_close = "604800s"
  }

  notification_channels = [google_monitoring_notification_channel.email.id]
}
