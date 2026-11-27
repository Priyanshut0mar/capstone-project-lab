
terraform {
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.35"
    }
  }
}

provider "kubernetes" {
  config_path = pathexpand("~/.kube/config")
}

resource "kubernetes_namespace" "expense" {
  metadata {
    name = var.namespace
  }
}

resource "kubernetes_deployment" "expense_app" {
  metadata {
    name      = "expense-tracker-terraform"
    namespace = kubernetes_namespace.expense.metadata[0].name

    labels = {
      app = "expense-tracker-terraform"
    }
  }

  spec {
    replicas = var.replicas

    selector {
      match_labels = {
        app = "expense-tracker-terraform"
      }
    }

    template {
      metadata {
        labels = {
          app = "expense-tracker-terraform"
        }
      }

      spec {
        container {
          name              = "expense-tracker"
          image             = var.container_image
          image_pull_policy = "IfNotPresent"

          port {
            container_port = 5000
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "expense_service" {
  metadata {
    name      = "expense-tracker-terraform-service"
    namespace = kubernetes_namespace.expense.metadata[0].name
  }

  spec {
    selector = {
      app = "expense-tracker-terraform"
    }

    port {
      port        = 5000
      target_port = 5000
      node_port   = var.node_port
    }

    type = "NodePort"
  }
}
