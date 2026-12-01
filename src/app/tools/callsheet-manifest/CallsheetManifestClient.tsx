"use client";

import { useEffect, useState } from "react";
import {
  Printer,
  Plus,
  Trash2,
  Clock,
  CheckCircle2,
  FileWarning,
  Download,
} from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";

export interface ManifestItem {
  id: string;
  category: "Camera Body" | "Optics & Lenses" | "Power & Battery" | "Monitoring & Wireless" | "Support & Rigging";
  name: string;
  serialNumber: string;
  pelicanCaseNo: string;
  status: "Pending Inspection" | "Verified" | "Calibrated" | "Passed 100%";
  notes: string;
}

interface BookingOption {
  id: string;
  reference_code: string;
  start_date: string;
  end_date: string;
  status: string;
  contact_name?: string;
  delivery_method?: string;
  booking_items?: Array<{
    quantity: number;
    product?: {
      name?: string;
      slug?: string;
      category?: { name?: string; slug?: string } | null;
    } | null;
  }>;
}

function mapProductCategoryToManifest(
  rawName?: string,
  rawSlug?: string
): ManifestItem["category"] {
  const combined = `${rawName || ""} ${rawSlug || ""}`.toLowerCase();
  if (combined.includes("lens") || combined.includes("optic")) return "Optics & Lenses";
  if (combined.includes("power") || combined.includes("batter")) return "Power & Battery";
  if (combined.includes("monitor") || combined.includes("wireless") || combined.includes("audio")) {
    return "Monitoring & Wireless";
  }
  if (
    combined.includes("gimbal") ||
    combined.includes("stabilizer") ||
    combined.includes("tripod") ||
    combined.includes("rig") ||
    combined.includes("accessor") ||
    combined.includes("light")
  ) {
    return "Support & Rigging";
  }
  return "Camera Body";
}

const PRESET_PACKAGES: { [key: string]: { title: string; items: ManifestItem[] } } = {
  arriAlexa35: {
    title: "ARRI Alexa 35 Master Commercial Package (Template)",
    items: [
      { id: "1", category: "Camera Body", name: "ARRI Alexa 35 (4.6K 3:2 Open Gate)", serialNumber: "ASSIGNED AT DISPATCH", pelicanCaseNo: "PEL-TBD", status: "Pending Inspection", notes: "Sensor check pending pre-dispatch QA" },
      { id: "2", category: "Optics & Lenses", name: "Cooke S4/i Prime Set (25mm, 32mm, 50mm, 75mm)", serialNumber: "ASSIGNED AT DISPATCH", pelicanCaseNo: "PEL-TBD", status: "Pending Inspection", notes: "Back-focus check pending" },
      { id: "3", category: "Power & Battery", name: "4x Core SWX Hypercore NEO 150 (147Wh V-Mount) + Dual Quad Charger", serialNumber: "ASSIGNED AT DISPATCH", pelicanCaseNo: "PEL-TBD", status: "Pending Inspection", notes: "Charge verification pending" },
      { id: "4", category: "Monitoring & Wireless", name: "SmallHD Cine 7 Touchscreen Monitor + Teradek Bolt 4K LT 750", serialNumber: "ASSIGNED AT DISPATCH", pelicanCaseNo: "PEL-TBD", status: "Pending Inspection", notes: "TX/RX pairing pending" },
      { id: "5", category: "Support & Rigging", name: "O'Connor Ultimate 1040 Fluid Head + 30L Carbon Fiber Tripod", serialNumber: "ASSIGNED AT DISPATCH", pelicanCaseNo: "BAG-TBD", status: "Pending Inspection", notes: "Fluid head check pending" },
    ],
  },
  redRaptor: {
    title: "RED V-Raptor 8K VV Anamorphic Cinema Kit (Template)",
    items: [
      { id: "1", category: "Camera Body", name: "RED V-Raptor 8K VV VistaVision Body", serialNumber: "ASSIGNED AT DISPATCH", pelicanCaseNo: "PEL-TBD", status: "Pending Inspection", notes: "Black shading check pending" },
      { id: "2", category: "Optics & Lenses", name: "Atlas Orion 2.0x Anamorphic Primes (40mm, 65mm, 100mm)", serialNumber: "ASSIGNED AT DISPATCH", pelicanCaseNo: "PEL-TBD", status: "Pending Inspection", notes: "Collimation check pending" },
      { id: "3", category: "Power & Battery", name: "3x Bebob V290 Micro High-Capacity V-Mount (294Wh)", serialNumber: "ASSIGNED AT DISPATCH", pelicanCaseNo: "PEL-TBD", status: "Pending Inspection", notes: "Load test pending" },
      { id: "4", category: "Monitoring & Wireless", name: "RED Touch 7.0\" LCD + Teradek Bolt 4K 1500 TX/RX", serialNumber: "ASSIGNED AT DISPATCH", pelicanCaseNo: "PEL-TBD", status: "Pending Inspection", notes: "Cables check pending" },
      { id: "5", category: "Support & Rigging", name: "Tilta Camera Cage System with 15mm Baseplate & Top Handle", serialNumber: "ASSIGNED AT DISPATCH", pelicanCaseNo: "PEL-TBD", status: "Pending Inspection", notes: "Hardware check pending" },
    ],
  },
};

export default function CallsheetManifestClient() {
  const [productionTitle, setProductionTitle] = useState("");
  const [director, setDirector] = useState("");
  const [cinematographer, setCinematographer] = useState("");
  const [firstAC, setFirstAC] = useState("");
  const [qaOfficer, setQaOfficer] = useState("");
  const [orderRef, setOrderRef] = useState("DRAFT-UNLINKED");
  const [shootDates, setShootDates] = useState("");
  const [location, setLocation] = useState("");
  const [isOfficialBooking, setIsOfficialBooking] = useState(false);

  const [bookings, setBookings] = useState<BookingOption[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState("");
  const [items, setItems] = useState<ManifestItem[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/bookings")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.success || !Array.isArray(json.data)) return;
        setBookings(json.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLoadBooking = (bookingId: string) => {
    setSelectedBookingId(bookingId);
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) {
      setIsOfficialBooking(false);
      setOrderRef("DRAFT-UNLINKED");
      return;
    }

    setIsOfficialBooking(["approved", "ready_for_pickup", "rented", "paid", "confirmed"].includes(booking.status));
    setOrderRef(booking.reference_code || booking.id);
    setShootDates(`${booking.start_date} → ${booking.end_date}`);
    setFirstAC(booking.contact_name || "");

    const mappedItems: ManifestItem[] = (booking.booking_items || []).map((bi, idx) => ({
      id: `${booking.id}-${idx}`,
      category: mapProductCategoryToManifest(
        bi.product?.category?.name,
        bi.product?.category?.slug
      ),
      name: bi.product?.name || `Booked Equipment #${idx + 1}`,
      serialNumber: "ASSIGNED AT HANDOVER",
      pelicanCaseNo: "PEL-TBD",
      status: "Pending Inspection",
      notes: `Qty: ${bi.quantity || 1} — Pending pre-dispatch inspection`,
    }));

    setItems(mappedItems);
  };

  const handleAddItem = () => {
    const newItem: ManifestItem = {
      id: Date.now().toString(),
      category: "Optics & Lenses",
      name: "",
      serialNumber: "SN-PENDING",
      pelicanCaseNo: "PEL-TBD",
      status: "Pending Inspection",
      notes: "Inspection pending",
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateItem = (id: string, field: keyof ManifestItem, value: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleLoadPreset = (key: string) => {
    if (PRESET_PACKAGES[key]) {
      setIsOfficialBooking(false);
      setOrderRef("DRAFT-TEMPLATE");
      setItems(PRESET_PACKAGES[key].items.map((item) => ({ ...item })));
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const generatedDateIST = new Date().toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="space-y-8">
      {/* ─── ACTION BAR (BOOKING LOADER, PRESETS & PRINT CONTROLS) ─── */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-neutral-900/80 p-4 backdrop-blur print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          {bookings.length > 0 && (
            <div className="flex items-center gap-2 mr-2">
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              <select
                value={selectedBookingId}
                onChange={(e) => handleLoadBooking(e.target.value)}
                aria-label="Load authenticated booking"
                className="rounded-lg border border-emerald-400/40 bg-neutral-950 px-3 py-1.5 text-xs font-mono text-emerald-300 focus:outline-none"
              >
                <option value="">Load Your Booking...</option>
                {bookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.reference_code} ({b.start_date} → {b.end_date})
                  </option>
                ))}
              </select>
            </div>
          )}

          <span className="text-xs font-mono text-neutral-400">Template:</span>
          <button
            type="button"
            onClick={() => handleLoadPreset("arriAlexa35")}
            className="px-3 py-1.5 rounded-lg border border-amber-400/40 bg-amber-400/10 text-amber-300 text-xs font-mono font-bold hover:bg-amber-400/20 transition"
          >
            ARRI Alexa 35 Kit
          </button>
          <button
            type="button"
            onClick={() => handleLoadPreset("redRaptor")}
            className="px-3 py-1.5 rounded-lg border border-cyan-400/40 bg-cyan-400/10 text-cyan-300 text-xs font-mono font-bold hover:bg-cyan-400/20 transition"
          >
            RED V-Raptor Kit
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleAddItem}
            className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-neutral-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-neutral-700 transition"
          >
            <Plus className="h-4 w-4" /> Add Gear Line
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-xl bg-linear-to-r from-amber-400 to-amber-500 px-5 py-2 text-xs font-black uppercase tracking-wider text-black hover:opacity-90 shadow-lg shadow-amber-400/20 transition"
          >
            <Printer className="h-4 w-4" /> Print / Export PDF
          </button>
        </div>
      </div>

      {/* ─── PRINTABLE MANIFEST SLATE CONTAINER ─── */}
      <div className="rounded-3xl border border-white/20 bg-neutral-950 p-6 sm:p-10 shadow-2xl space-y-8 print:border-black print:bg-white print:text-black print:p-2 print:shadow-none">
        {/* HEADER SLATE BANNER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b-2 border-amber-400/80 pb-6 gap-4 print:border-black">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-3.5 w-3.5 rounded-full bg-amber-400 print:bg-black" />
              <h2 className="text-2xl sm:text-3xl font-black tracking-widest uppercase text-white print:text-black font-mono">
                AUREVIA CINEMA RENTALS
              </h2>
            </div>
            <p className="mt-1 text-xs font-mono text-neutral-400 print:text-neutral-700">
              {isOfficialBooking
                ? "BOOKING EQUIPMENT MANIFEST & PRE-DISPATCH CHECKLIST"
                : "DRAFT PRODUCTION PLANNING MANIFEST — NOT AN OFFICIAL DISPATCH CERTIFICATE"}
            </p>
          </div>

          <div className="text-right font-mono text-xs space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-amber-400/10 border border-amber-400/40 text-amber-300 print:border-black print:text-black font-bold">
              {!isOfficialBooking && <FileWarning className="h-3.5 w-3.5" />}
              <span>{isOfficialBooking ? `BOOKING REF: ${orderRef}` : `DRAFT: ${orderRef}`}</span>
            </div>
            <p className="text-[10px] text-neutral-400 print:text-neutral-600">
              GENERATED: {generatedDateIST} (IST)
            </p>
          </div>
        </div>

        {/* PRODUCTION METADATA GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 rounded-2xl border border-white/10 bg-neutral-900/50 p-5 print:border-neutral-300 print:bg-neutral-50 text-xs font-mono">
          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 print:text-neutral-600 uppercase">Production Project:</label>
            <input
              type="text"
              placeholder="Enter production title"
              value={productionTitle}
              onChange={(e) => setProductionTitle(e.target.value)}
              className="w-full bg-transparent font-bold text-white print:text-black placeholder:text-neutral-600 focus:outline-none focus:border-b border-amber-400"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 print:text-neutral-600 uppercase">Director:</label>
            <input
              type="text"
              placeholder="Enter director name"
              value={director}
              onChange={(e) => setDirector(e.target.value)}
              className="w-full bg-transparent font-bold text-white print:text-black placeholder:text-neutral-600 focus:outline-none focus:border-b border-amber-400"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 print:text-neutral-600 uppercase">Booking Reference:</label>
            <input
              type="text"
              value={orderRef}
              onChange={(e) => setOrderRef(e.target.value)}
              className="w-full bg-transparent font-bold text-cyan-300 print:text-black focus:outline-none focus:border-b border-amber-400"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 print:text-neutral-600 uppercase">Director of Photography (DP):</label>
            <input
              type="text"
              placeholder="Enter cinematographer name"
              value={cinematographer}
              onChange={(e) => setCinematographer(e.target.value)}
              className="w-full bg-transparent font-bold text-white print:text-black placeholder:text-neutral-600 focus:outline-none focus:border-b border-amber-400"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 print:text-neutral-600 uppercase">1st Assistant Camera / Renter:</label>
            <input
              type="text"
              placeholder="Enter 1st AC or renter name"
              value={firstAC}
              onChange={(e) => setFirstAC(e.target.value)}
              className="w-full bg-transparent font-bold text-white print:text-black placeholder:text-neutral-600 focus:outline-none focus:border-b border-amber-400"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 print:text-neutral-600 uppercase">Shoot Dates &amp; Duration:</label>
            <input
              type="text"
              placeholder="YYYY-MM-DD → YYYY-MM-DD"
              value={shootDates}
              onChange={(e) => setShootDates(e.target.value)}
              className="w-full bg-transparent font-bold text-amber-300 print:text-black placeholder:text-neutral-600 focus:outline-none focus:border-b border-amber-400"
            />
          </div>

          <div className="space-y-1 sm:col-span-3">
            <label className="text-[10px] text-neutral-400 print:text-neutral-600 uppercase">Stage / Location:</label>
            <input
              type="text"
              placeholder="Enter shoot location or studio"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-transparent font-bold text-white print:text-black placeholder:text-neutral-600 focus:outline-none focus:border-b border-amber-400"
            />
          </div>
        </div>

        {/* EQUIPMENT TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead>
              <tr className="border-b-2 border-white/20 print:border-black text-neutral-400 print:text-black text-[11px] uppercase tracking-wider">
                <th className="py-3 px-2">#</th>
                <th className="py-3 px-2">Category</th>
                <th className="py-3 px-2">Equipment Description &amp; Model</th>
                <th className="py-3 px-2">Serial Number</th>
                <th className="py-3 px-2">Pelican Case #</th>
                <th className="py-3 px-2">Check Status</th>
                <th className="py-3 px-2">Notes</th>
                <th className="py-3 px-2 print:hidden">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 print:divide-neutral-300">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-neutral-500">
                    No equipment lines added yet. Load your authenticated booking above, choose a template, or click &ldquo;Add Gear Line&rdquo;.
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-white/5 print:hover:bg-transparent">
                    <td className="py-3 px-2 font-bold text-neutral-500">{idx + 1}</td>
                    <td className="py-3 px-2 text-neutral-300 print:text-neutral-700">
                      <input
                        type="text"
                        value={item.category}
                        onChange={(e) => handleUpdateItem(item.id, "category", e.target.value)}
                        className="bg-transparent text-white print:text-black w-28 focus:outline-none"
                      />
                    </td>
                    <td className="py-3 px-2 font-bold text-white print:text-black">
                      <input
                        type="text"
                        placeholder="Equipment model"
                        value={item.name}
                        onChange={(e) => handleUpdateItem(item.id, "name", e.target.value)}
                        className="bg-transparent text-white print:text-black w-full min-w-50 font-bold focus:outline-none"
                      />
                    </td>
                    <td className="py-3 px-2 text-amber-300 print:text-black">
                      <input
                        type="text"
                        value={item.serialNumber}
                        onChange={(e) => handleUpdateItem(item.id, "serialNumber", e.target.value)}
                        className="bg-transparent text-amber-300 print:text-black w-32 focus:outline-none"
                      />
                    </td>
                    <td className="py-3 px-2 text-cyan-300 print:text-black">
                      <input
                        type="text"
                        value={item.pelicanCaseNo}
                        onChange={(e) => handleUpdateItem(item.id, "pelicanCaseNo", e.target.value)}
                        className="bg-transparent text-cyan-300 print:text-black w-20 focus:outline-none font-bold"
                      />
                    </td>
                    <td className="py-3 px-2">
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          item.status === "Pending Inspection"
                            ? "text-amber-400 print:text-black"
                            : "text-emerald-400 print:text-black"
                        }`}
                      >
                        {item.status === "Pending Inspection" ? (
                          <Clock className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-neutral-400 print:text-neutral-600">
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) => handleUpdateItem(item.id, "notes", e.target.value)}
                        className="bg-transparent text-neutral-300 print:text-black w-full min-w-37.5 focus:outline-none"
                      />
                    </td>
                    <td className="py-3 px-2 print:hidden">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-neutral-500 hover:text-red-400 transition"
                        title="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* BOTTOM SIGN-OFF CERTIFICATION & LEGAL ACKNOWLEDGEMENT */}
        <div className="border-t-2 border-white/20 pt-6 space-y-6 print:border-black">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs font-mono">
            {/* 1st AC / Crew Sign-off */}
            <div className="border border-white/10 rounded-xl p-4 bg-neutral-900/40 print:border-black print:bg-white space-y-4">
              <p className="font-bold text-white print:text-black uppercase">
                1. Camera Department Verification &amp; Acceptance
              </p>
              <p className="text-[11px] text-neutral-400 print:text-neutral-700 leading-relaxed">
                Sign upon physical handover after verifying all serial numbers, optics, sensors, and flight-case contents at pickup or delivery.
              </p>
              <div className="pt-6 flex justify-between items-end border-b border-dashed border-white/30 print:border-black pb-2">
                <span className="text-[10px] text-neutral-400 print:text-black">Renter / 1st AC Signature:</span>
                <span className="text-neutral-500 print:text-black text-xs">{firstAC || "______________________"}</span>
              </div>
            </div>

            {/* AUREVIA Dispatch Lead Sign-off */}
            <div className="border border-white/10 rounded-xl p-4 bg-neutral-900/40 print:border-black print:bg-white space-y-4">
              <p className="font-bold text-white print:text-black uppercase">
                2. AUREVIA Vault Dispatch &amp; Inspection Sign-Off
              </p>
              <p className="text-[11px] text-neutral-400 print:text-neutral-700 leading-relaxed">
                Authorized AUREVIA staff must complete physical inspection and record serial numbers before official dispatch clearance.
              </p>
              <div className="pt-6 flex justify-between items-end border-b border-dashed border-white/30 print:border-black pb-2">
                <span className="text-[10px] text-neutral-400 print:text-black">Staff Inspector:</span>
                <input
                  type="text"
                  placeholder="______________________"
                  value={qaOfficer}
                  onChange={(e) => setQaOfficer(e.target.value)}
                  className="bg-transparent text-right text-emerald-400 print:text-black placeholder:text-neutral-600 text-xs focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* WATERMARK FOOTER */}
          <div className="flex flex-wrap justify-between items-center gap-2 text-[10px] font-mono text-neutral-500 print:text-black">
            <span>
              {BUSINESS_CONFIG.brand.fullName.toUpperCase()} &middot; CONCIERGE SUPPORT: {BUSINESS_CONFIG.contact.phoneDisplay} ({BUSINESS_CONFIG.hours.shortSummary})
            </span>
            <span>
              {isOfficialBooking ? "BOOKING MANIFEST" : "DRAFT MANIFEST"} &middot; {BUSINESS_CONFIG.locations.primaryVault.city.toUpperCase()} VAULT
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
