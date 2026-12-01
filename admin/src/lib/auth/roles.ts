export const ADMIN_STAFF_ROLES = [
  "staff",
  "admin",
  "super_admin",
  "business_owner",
  "operations_manager",
  "inventory_manager",
  "booking_manager",
  "finance_manager",
  "verification_officer",
  "equipment_technician",
  "delivery_staff",
  "customer_support",
  "content_manager",
  "auditor",
] as const;

export type AdminStaffRole = (typeof ADMIN_STAFF_ROLES)[number];

/**
 * Checks whether a profile role grants access to the AUREVIA Admin Portal.
 * Customers and unknown roles are rejected fail-closed.
 */
export function isAdminStaffRole(role: unknown): role is AdminStaffRole {
  return typeof role === "string" && (ADMIN_STAFF_ROLES as readonly string[]).includes(role);
}

export const REFERRAL_WRITE_ROLES: readonly AdminStaffRole[] = [
  "staff",
  "admin",
  "super_admin",
  "business_owner",
  "operations_manager",
  "booking_manager",
  "finance_manager",
  "customer_support",
] as const;

export function canManageReferrals(role: unknown): boolean {
  return typeof role === "string" && (REFERRAL_WRITE_ROLES as readonly string[]).includes(role);
}
