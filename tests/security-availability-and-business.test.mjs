import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { checkProductAvailability, datesOverlap } from "../src/lib/services/availabilityEngine.ts";
import { escapeHtml, isSafeIdentifier } from "../src/lib/security/sanitize.ts";
import { BUSINESS_CONFIG, isServiceableCity } from "../src/config/business.ts";
import { calculateOpticalSpecs } from "../src/lib/utils/optical-calculator.ts";
import { calculatePowerAndMedia } from "../src/lib/utils/power-media-calculator.ts";

describe("Security Sanitization & Identifier Validation", () => {
  test("escapeHtml neutralizes script tags and attributes", () => {
    const raw = `<script>alert("xss")</script> & 'quotes'`;
    const safe = escapeHtml(raw);
    assert.equal(
      safe,
      "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;quotes&#39;"
    );
  });

  test("isSafeIdentifier accepts valid UUIDs and slugs, rejects PostgREST filter injection", () => {
    assert.equal(isSafeIdentifier("canon-eos-r5"), true);
    assert.equal(isSafeIdentifier("p1000000-0000-0000-0000-000000000001"), true);
    assert.equal(isSafeIdentifier("id.eq.1,slug.eq.2"), false);
    assert.equal(isSafeIdentifier("../etc/passwd"), false);
    assert.equal(isSafeIdentifier(""), false);
  });
});

describe("Availability Engine Fail-Closed Guarantees", () => {
  test("rejects uncataloged equipment instead of fabricating stock", async () => {
    const res = await checkProductAvailability(
      "non-existent-camera-9999",
      "2026-12-10",
      "2026-12-12",
      1
    );
    assert.equal(res.available, false);
    assert.equal(res.availableStock, 0);
  });

  test("rejects invalid date ranges where startDate > endDate", async () => {
    const res = await checkProductAvailability(
      "canon-eos-r5",
      "2026-12-15",
      "2026-12-10",
      1
    );
    assert.equal(res.available, false);
    assert.match(res.reason || "", /Invalid rental date range/i);
  });

  test("rejects malformed product identifiers", async () => {
    const res = await checkProductAvailability(
      "canon,id.neq.null",
      "2026-12-10",
      "2026-12-12",
      1
    );
    assert.equal(res.available, false);
    assert.equal(res.availableStock, 0);
  });

  test("datesOverlap accurately detects overlapping and disjoint rental windows", () => {
    assert.equal(datesOverlap("2026-12-10", "2026-12-12", "2026-12-12", "2026-12-14"), true);
    assert.equal(datesOverlap("2026-12-10", "2026-12-12", "2026-12-13", "2026-12-15"), false);
  });
});

describe("Centralized Business Configuration & Delivery Zones", () => {
  test("validates serviceable Karnataka hubs and rejects unsupported regions", () => {
    assert.equal(isServiceableCity("Gadag"), true);
    assert.equal(isServiceableCity("Bengaluru"), true);
    assert.equal(isServiceableCity("Hubli, Karnataka"), true);
    assert.equal(isServiceableCity("Atlantis"), false);
    assert.equal(BUSINESS_CONFIG.locations.primaryVault.city, "Gadag");
  });
});

describe("Optical & Sensor Calculator Accuracy", () => {
  test("computes 1.00 crop factor and ~54.4° HFOV for 35mm lens on 36x24mm Full Frame", () => {
    const ffSensor = {
      id: "ff-test",
      brand: "Canon",
      name: "Full Frame",
      sensorName: "35mm Full Frame",
      sensorWidthMm: 36.0,
      sensorHeightMm: 24.0,
      nativeResolution: "8192x4320",
      mount: "RF",
      baseIso: "800",
      dynamicRangeStops: "14+",
    };
    const result = calculateOpticalSpecs(ffSensor, 35, 1.0, 2.8, 3.0, 43.3);
    assert.equal(result.cropFactor, 1);
    assert.equal(result.equivalentFocalLengthMm, 35);
    assert.ok(result.horizontalFovDeg > 54 && result.horizontalFovDeg < 55);
    assert.equal(result.hasVignetting, false);
  });

  test("widens horizontal FOV for 2.0x anamorphic squeeze: 2 * atan((W * squeeze) / (2 * f))", () => {
    const ffSensor = {
      id: "ff-test",
      brand: "Canon",
      name: "Full Frame",
      sensorName: "35mm Full Frame",
      sensorWidthMm: 36.0,
      sensorHeightMm: 24.0,
      nativeResolution: "8192x4320",
      mount: "RF",
      baseIso: "800",
      dynamicRangeStops: "14+",
    };
    const spherical = calculateOpticalSpecs(ffSensor, 50, 1.0, 2.8, 3.0, 43.3);
    const anamorphic = calculateOpticalSpecs(ffSensor, 50, 2.0, 2.8, 3.0, 43.3);
    assert.ok(anamorphic.horizontalFovDeg > spherical.horizontalFovDeg);
    assert.ok(anamorphic.diagonalFovDeg > spherical.diagonalFovDeg);
    assert.equal(anamorphic.cropFactor, spherical.cropFactor);
    assert.equal(anamorphic.hasVignetting, spherical.hasVignetting);
    // 2 * atan((36 * 2) / (2 * 50)) = 2 * atan(0.72) ~= 71.5 deg
    assert.ok(anamorphic.horizontalFovDeg > 71 && anamorphic.horizontalFovDeg < 72);
    // 2 * atan(hypot(72, 24) / (2 * 50)) = 2 * atan(0.75894) ~= 74.4 deg
    assert.ok(anamorphic.diagonalFovDeg > 74 && anamorphic.diagonalFovDeg < 75);
  });
});

describe("Power & Media Calculator Accuracy", () => {
  test("accounts for conversion efficiency, safety margin, and decimal vs binary storage", () => {
    const metrics = calculatePowerAndMedia({
      cameraPowerWatts: 90,
      accessoryWatts: 0,
      shootingHoursPerDay: 10,
      rollingRatioPercent: 50,
      multiDayCount: 1,
      batteryCapacityWh: 150,
      batteryPricePerDay: 499,
      conversionEfficiency: 0.9,
      safetyMarginPercent: 20,
      bitrateMBpsAt24fps: 100,
      frameRate: 24,
      mediaCapacityGB: 1000,
      mediaPricePerDay: 899,
    });

    // 90W / 0.9 = 100W effective draw; 10h = 1000Wh; +20% = 1200Wh -> 8x 150Wh batteries
    assert.equal(metrics.effectiveDrawWatts, 100);
    assert.equal(metrics.dailyEnergyWh, 1000);
    assert.equal(metrics.dailyEnergyWithBufferWh, 1200);
    assert.equal(metrics.batteriesNeededPerDay, 8);
    // 5h rolling = 18000s * 100MB/s = 1,800,000 MB = 1800 GB decimal, ~1676 GiB binary
    assert.equal(metrics.totalDailyDataGB, 1800);
    assert.equal(metrics.totalDailyDataGiB, 1676);
  });
});
