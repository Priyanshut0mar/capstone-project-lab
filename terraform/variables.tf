
variable "namespace" {
  description = "Kubernetes namespace"
  type        = string
  default     = "expense-infra"
}

variable "replicas" {
  description = "Number of application replicas"
  type        = number
  default     = 2
}

variable "container_image" {
  description = "Expense Tracker Docker image"
  type        = string
  default     = "expense-tracker:v1"
}

variable "node_port" {
  description = "Kubernetes NodePort"
  type        = number
  default     = 30082
}
