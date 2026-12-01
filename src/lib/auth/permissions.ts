export type UserRole =
  | "customer"
  | "staff"
  | "admin"
  | "super_admin"
  | "business_owner"
  | "operations_manager"
  | "inventory_manager"
  | "booking_manager"
  | "finance_manager"
  | "verification_officer"
  | "equipment_technician"
  | "delivery_staff"
  | "customer_support"
  | "content_manager"
  | "auditor";

export type Permission =
  | "dashboard.read"
  | "equipment.read"
  | "equipment.create"
  | "equipment.update"
  | "equipment.archive"
  | "inventory.read"
  | "inventory.manage"
  | "booking.read"
  | "booking.create"
  | "booking.update"
  | "booking.cancel"
  | "booking.approve"
  | "booking.delete"
  | "customer.read"
  | "customer.manage"
  | "support.read"
  | "support.manage"
  | "verification.read"
  | "verification.review"
  | "verification.approve"
  | "verification.reject"
  | "payment.read"
  | "payment.reconcile"
  | "refund.request"
  | "refund.approve"
  | "refund.process"
  | "invoice.read"
  | "invoice.generate"
  | "maintenance.read"
  | "maintenance.manage"
  | "delivery.read"
  | "delivery.manage"
  | "staff.read"
  | "staff.manage"
  | "settings.read"
  | "settings.update"
  | "audit.read"
  | "reports.read"
  | "reports.export";

const ALL_PERMISSIONS: Permission[] = [
  "dashboard.read", "equipment.read", "equipment.create", "equipment.update", "equipment.archive",
  "inventory.read", "inventory.manage", "booking.read", "booking.create", "booking.update",
  "booking.cancel", "booking.approve", "booking.delete", "customer.read", "customer.manage", "support.read", "support.manage", "verification.read",
  "verification.review", "verification.approve", "verification.reject", "payment.read",
  "payment.reconcile", "refund.request", "refund.approve", "refund.process", "invoice.read",
  "invoice.generate", "maintenance.read", "maintenance.manage", "delivery.read", "delivery.manage",
  "staff.read", "staff.manage", "settings.read", "settings.update", "audit.read",
  "reports.read", "reports.export",
];

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  customer: [],
  super_admin: ALL_PERMISSIONS,
  business_owner: ALL_PERMISSIONS,
  admin: ALL_PERMISSIONS.filter((p) => p !== "staff.manage"),
  operations_manager: [
    "dashboard.read", "equipment.read", "equipment.update", "inventory.read", "inventory.manage",
    "booking.read", "booking.create", "booking.update", "booking.cancel", "booking.approve",
    "customer.read", "support.read", "support.manage", "verification.read", "maintenance.read", "maintenance.manage",
    "delivery.read", "delivery.manage", "reports.read",
  ],
  inventory_manager: ["dashboard.read", "equipment.read", "equipment.create", "equipment.update", "equipment.archive", "inventory.read", "inventory.manage", "maintenance.read", "maintenance.manage"],
  booking_manager: ["dashboard.read", "booking.read", "booking.create", "booking.update", "booking.cancel", "booking.approve", "customer.read", "support.read", "inventory.read", "delivery.read", "delivery.manage"],
  finance_manager: ["dashboard.read", "booking.read", "payment.read", "payment.reconcile", "refund.request", "refund.approve", "refund.process", "invoice.read", "invoice.generate", "reports.read", "reports.export"],
  verification_officer: ["dashboard.read", "customer.read", "verification.read", "verification.review", "verification.approve", "verification.reject"],
  equipment_technician: ["dashboard.read", "equipment.read", "inventory.read", "inventory.manage", "maintenance.read", "maintenance.manage"],
  delivery_staff: ["dashboard.read", "booking.read", "delivery.read", "delivery.manage"],
  customer_support: ["dashboard.read", "booking.read", "customer.read", "support.read", "support.manage", "refund.request"],
  content_manager: ["dashboard.read", "equipment.read", "equipment.update", "settings.read"],
  auditor: ["dashboard.read", "booking.read", "payment.read", "invoice.read", "audit.read", "reports.read"],
  staff: [
    "dashboard.read", "equipment.read", "inventory.read", "inventory.manage",
    "booking.read", "booking.update", "booking.approve", "customer.read", "support.read", "support.manage",
    "verification.read", "verification.review", "maintenance.read", "maintenance.manage",
    "delivery.read", "delivery.manage", "invoice.read", "reports.read",
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  const perms = ROLE_PERMISSIONS[role];
  return Array.isArray(perms) && perms.includes(permission);
}
