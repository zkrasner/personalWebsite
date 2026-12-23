variable "project_id" {
  description = "GCP project ID"
  type        = string
}

variable "region" {
  description = "GCP region for resources"
  type        = string
  default     = "us-central1"
}

variable "allowed_origins" {
  description = "Comma-separated list of allowed CORS origins"
  type        = string
  default     = "https://zkrasner.com"
}

variable "hardcover_user_id" {
  description = "Hardcover user ID whose bookshelf is synced"
  type        = number
  default     = 217667
}

variable "alert_email" {
  description = "Email address for sync failure alerts"
  type        = string
  sensitive   = true

  validation {
    condition     = can(regex("^[^@\\s]+@[^@\\s]+$", var.alert_email))
    error_message = "alert_email must be a valid email address (set TF_VAR_alert_email)."
  }
}

variable "ga_reader_member" {
  description = "Who may act as the GA4 reader service account, e.g. user:you@example.com"
  type        = string
  sensitive   = true

  validation {
    condition     = can(regex("^user:[^@\\s]+@[^@\\s]+$", var.ga_reader_member))
    error_message = "ga_reader_member must look like user:you@example.com (set TF_VAR_ga_reader_member)."
  }
}
