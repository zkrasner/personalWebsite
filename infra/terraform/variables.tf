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
