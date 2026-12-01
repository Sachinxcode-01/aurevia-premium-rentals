import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { hasPermission, ROLE_PERMISSIONS } from "../src/lib/auth/permissions.ts";
import { ADMIN_STAFF_ROLES, isAdminStaffRole, canManageReferrals } from "../admin/src/lib/auth/roles.ts";
import { escapeCsvCell } from "../src/lib/security/sanitize.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

describe("Granular Admin RBAC Matrix & Least Privilege", () => {
  test("customer role is denied every administrative permission", () => {
    assert.deepEqual(ROLE_PERMISSIONS.customer, []);
    assert.equal(hasPermission("customer", "dashboard.read"), false);
    assert.equal(hasPermission("customer", "booking.read"), false);
    assert.equal(hasPermission("customer", "staff.manage"), false);
  });

  test("super_admin and business_owner hold full administrative control", () => {
    assert.equal(hasPermission("super_admin", "staff.manage"), true);
    assert.equal(hasPermission("business_owner", "staff.manage"), true);
    assert.equal(hasPermission("business_owner", "settings.update"), true);
  });

  test("admin has operational permissions but cannot manage privileged staff tiers directly", () => {
    assert.equal(hasPermission("admin", "dashboard.read"), true);
    assert.equal(hasPermission("admin", "booking.approve"), true);
    assert.equal(hasPermission("admin", "staff.read"), true);
    assert.equal(hasPermission("admin", "staff.manage"), false);
  });

  test("granular operational roles respect separation of duties", () => {
    assert.equal(hasPermission("finance_manager", "refund.process"), true);
    assert.equal(hasPermission("finance_manager", "reports.export"), true);
    assert.equal(hasPermission("finance_manager", "equipment.archive"), false);

    assert.equal(hasPermission("verification_officer", "verification.approve"), true);
    assert.equal(hasPermission("verification_officer", "payment.reconcile"), false);

    assert.equal(hasPermission("delivery_staff", "delivery.manage"), true);
    assert.equal(hasPermission("delivery_staff", "refund.approve"), false);

    assert.equal(hasPermission("customer_support", "support.manage"), true);
    assert.equal(hasPermission("customer_support", "customer.manage"), false);

    assert.equal(hasPermission("auditor", "audit.read"), true);
    assert.equal(hasPermission("auditor", "booking.cancel"), false);
    assert.equal(hasPermission("auditor", "booking.delete"), false);
    assert.equal(hasPermission("auditor", "settings.update"), false);

    // Booking cancellation vs permanent deletion separation
    assert.equal(hasPermission("operations_manager", "booking.cancel"), true);
    assert.equal(hasPermission("operations_manager", "booking.delete"), false);
    assert.equal(hasPermission("booking_manager", "booking.cancel"), true);
    assert.equal(hasPermission("booking_manager", "booking.delete"), false);
    assert.equal(hasPermission("super_admin", "booking.delete"), true);

    // Equipment update vs archive separation
    assert.equal(hasPermission("operations_manager", "equipment.update"), true);
    assert.equal(hasPermission("operations_manager", "equipment.archive"), false);
    assert.equal(hasPermission("content_manager", "equipment.update"), true);
    assert.equal(hasPermission("content_manager", "equipment.archive"), false);
    assert.equal(hasPermission("inventory_manager", "equipment.archive"), true);

    // Dashboard read without support read separation
    assert.equal(hasPermission("auditor", "dashboard.read"), true);
    assert.equal(hasPermission("auditor", "support.read"), false);
    assert.equal(hasPermission("delivery_staff", "dashboard.read"), true);
    assert.equal(hasPermission("delivery_staff", "support.read"), false);

    // Referral write role restrictions (read-only auditor excluded)
    assert.equal(canManageReferrals("auditor"), false);
    assert.equal(canManageReferrals("delivery_staff"), false);
    assert.equal(canManageReferrals("admin"), true);
    assert.equal(canManageReferrals("operations_manager"), true);
  });

  test("Admin portal role allowlist aligns with RBAC matrix", () => {
    assert.equal(isAdminStaffRole("customer"), false);
    assert.equal(isAdminStaffRole(""), false);
    assert.equal(isAdminStaffRole(undefined), false);

    for (const role of ADMIN_STAFF_ROLES) {
      assert.equal(isAdminStaffRole(role), true);
      assert.ok(ROLE_PERMISSIONS[role].length > 0, `Role ${role} should have permissions`);
    }
  });
});

describe("CSV Formula Injection Protection", () => {
  test("neutralizes leading formula triggers and quotes per RFC 4180", () => {
    assert.equal(escapeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
    assert.equal(escapeCsvCell("+1+1"), `"'+1+1"`);
    assert.equal(escapeCsvCell("-100"), `"'-100"`);
    assert.equal(escapeCsvCell("@SUM(A1:A2)"), `"'@SUM(A1:A2)"`);
    assert.equal(escapeCsvCell("Normal Text\nNext Line"), `"Normal Text Next Line"`);
  });
});

describe("Admin Auth, Fail-Closed Proxy, and Zero-Fabrication Guards", () => {
  test("admin login page contains no autofill buttons or hardcoded credentials", () => {
    const src = fs.readFileSync(
      path.join(ROOT, "admin/src/app/(auth)/admin-login/page.tsx"),
      "utf8"
    );
    assert.doesNotMatch(src, /Fill (?:Admin|Staff) Credentials/i);
    assert.doesNotMatch(src, /setEmail\(['"].*@gmail\.com['"]\)/i);
  });

  test("admin auth and RBAC never trust mutable user_metadata.role", () => {
    const adminAuthSrc = fs.readFileSync(
      path.join(ROOT, "admin/src/lib/actions/adminAuth.ts"),
      "utf8"
    );
    const callbackSrc = fs.readFileSync(
      path.join(ROOT, "admin/src/app/auth/callback/route.ts"),
      "utf8"
    );
    const rbacSrc = fs.readFileSync(path.join(ROOT, "src/lib/auth/rbac.ts"), "utf8");

    assert.doesNotMatch(adminAuthSrc, /user_metadata\?\.role/);
    assert.doesNotMatch(callbackSrc, /user_metadata\?\.role/);
    assert.doesNotMatch(rbacSrc, /user_metadata\?\.role/);
    assert.match(callbackSrc, /getSafeNextPath/);
  });

  test("admin proxy fails closed when Supabase env vars are missing", () => {
    const proxySrc = fs.readFileSync(path.join(ROOT, "admin/src/proxy.ts"), "utf8");
    assert.doesNotMatch(proxySrc, /wpyyixjbfkegqctbhtjj/);
    assert.match(proxySrc, /searchParams\.set\(["']error["'],\s*["']unconfigured["']\)/);
  });

  test("admin dashboard and analytics contain no fabricated mock metrics", () => {
    const dashSrc = fs.readFileSync(
      path.join(ROOT, "admin/src/app/(dashboard)/page.tsx"),
      "utf8"
    );
    const analyticsSrc = fs.readFileSync(
      path.join(ROOT, "admin/src/app/(dashboard)/analytics/page.tsx"),
      "utf8"
    );
    const activitySrc = fs.readFileSync(
      path.join(ROOT, "admin/src/app/(dashboard)/activity/page.tsx"),
      "utf8"
    );

    assert.doesNotMatch(dashSrc, /59996/);
    assert.doesNotMatch(analyticsSrc, /284240|Sony FX6 Cinema|68\.4%|42,800/);
    assert.doesNotMatch(activitySrc, /simulateAuditEvent|157\.48\.12\.90/);
  });
});
