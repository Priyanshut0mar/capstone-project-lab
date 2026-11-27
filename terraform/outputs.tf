
output "namespace" {
  value = kubernetes_namespace.expense.metadata[0].name
}

output "deployment_name" {
  value = kubernetes_deployment.expense_app.metadata[0].name
}

output "service_name" {
  value = kubernetes_service.expense_service.metadata[0].name
}

output "application_port" {
  value = kubernetes_service.expense_service.spec[0].port[0].port
}

output "node_port" {
  value = kubernetes_service.expense_service.spec[0].port[0].node_port
}
