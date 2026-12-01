"use client";

import React, { useState, useEffect, useCallback } from "react";
import { BarChart3, RefreshCw } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { adminApiClient } from "@/lib/api-client";

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState("30d");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [data, setData] = useState<any>({
    summary: {
      totalRevenue: 0,
      totalBookings: 0,
      averageOrderValue: 0,
      fleetUtilizationRate: 0,
    },
    timeSeries: [],
    topEquipment: [],
    retention: {
      distinctCustomers: 0,
      repeatRenterRate: 0,
      avgLtv: 0,
    },
    kycMetrics: {
      totalSubmissions: 0,
      approvedCount: 0,
      approvedPercent: 0,
      manualPercent: 0,
    },
  });

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
      setErrorMsg(null);
      try {
        const res = await adminApiClient.analytics(range);
        if (res.success && res.data) {
          setData(res.data);
        } else {
          setErrorMsg(res.error?.message || res.message || "Failed to load live analytics from backend.");
        }
      } catch (err: any) {
        setErrorMsg(err?.message || "Network error loading analytics.");
      } finally {
        setLoading(false);
      }
    }, [range]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-2xl font-light text-[#f5f1e8] font-serif flex items-center gap-3">
            <BarChart3 className="text-[#d8b36a]" size={24} />
            Business Intelligence &amp; Fleet Analytics
          </h1>
          <p className="text-xs text-[#9a9995] font-light mt-1">
            Revenue performance, rental utilization metrics, customer acquisition, and equipment ROI.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadAnalytics()}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-[#f5f1e8] hover:border-[#d8b36a]/40 transition disabled:opacity-50"
          >
            <RefreshCw size={14} className={`text-[#d8b36a] ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>

          <div className="flex items-center bg-[#121212] border border-white/10 rounded-xl p-1 text-xs">
            {["7d", "30d", "90d", "1y"].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 rounded-lg font-mono text-[11px] uppercase transition ${range === r
                    ? "bg-[#d8b36a] text-[#070707] font-semibold"
                    : "text-[#9a9995] hover:text-[#f5f1e8]"
                  }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="admin-card p-4 rounded-2xl">
          <span className="text-[10px] font-mono text-[#9a9995] uppercase">Period Revenue</span>
          <p className="text-xl font-bold font-mono text-[#f5f1e8] mt-1">
            ₹{Number(data.summary?.totalRevenue || 0).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="admin-card p-4 rounded-2xl">
          <span className="text-[10px] font-mono text-[#9a9995] uppercase">Total Reservations</span>
          <p className="text-xl font-bold font-mono text-emerald-400 mt-1">
            {data.summary?.totalBookings || 0} Bookings
          </p>
        </div>
        <div className="admin-card p-4 rounded-2xl">
          <span className="text-[10px] font-mono text-[#9a9995] uppercase">Average Order Value</span>
          <p className="text-xl font-bold font-mono text-[#d8b36a] mt-1">
            ₹{Number(data.summary?.averageOrderValue || 0).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="admin-card p-4 rounded-2xl">
          <span className="text-[10px] font-mono text-[#9a9995] uppercase">Fleet Utilization Rate</span>
          <p className="text-xl font-bold font-mono text-indigo-400 mt-1">
            {data.summary?.fleetUtilizationRate ?? 0}%
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
          {errorMsg}
        </div>
      )}

      <div className="admin-card p-6 rounded-2xl space-y-4">
        <h3 className="text-base font-medium text-[#f5f1e8]">Revenue Time-Series ({range.toUpperCase()})</h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.timeSeries || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" stroke="#9a9995" fontSize={11} tickLine={false} />
              <YAxis stroke="#9a9995" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v >= 1000 ? `${v / 1000}k` : v}`} />
              <Tooltip contentStyle={{ backgroundColor: "#121212", borderColor: "rgba(255,255,255,0.15)", borderRadius: "12px", fontSize: "12px" }} />
              <Bar dataKey="revenue" fill="#d8b36a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Equipment Revenue Share & Customer Analytics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Most Rented Equipment Breakdown */}
        <div className="admin-card p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-[#f5f1e8]">Top Rented Camera Rigs</h3>
            <span className="text-[10px] font-mono text-[#d8b36a] uppercase">Revenue Leaderboard</span>
          </div>
          <div className="h-60 w-full">
            {Array.isArray(data.topEquipment) && data.topEquipment.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={data.topEquipment}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis type="number" stroke="#9a9995" fontSize={10} tickFormatter={(v) => `₹${v >= 1000 ? `${v / 1000}k` : v}`} />
                  <YAxis type="category" dataKey="name" stroke="#f5f1e8" fontSize={11} width={110} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#121212", borderColor: "rgba(255,255,255,0.15)", borderRadius: "10px", fontSize: "11px" }} />
                  <Bar dataKey="revenue" fill="#3b82f6" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#9a9995]">
                No settled equipment bookings in the selected {range.toUpperCase()} window.
              </div>
            )}
          </div>
        </div>

        {/* Customer Retention & LTV Metrics */}
        <div className="admin-card p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-[#f5f1e8]">Customer Retention &amp; LTV</h3>
            <span className="text-[10px] font-mono text-emerald-400 uppercase">Loyalty Index</span>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[10px] font-mono text-[#9a9995] uppercase block">Repeat Renter Rate</span>
              <span className="text-2xl font-bold font-mono text-emerald-400 mt-1 block">
                {data.retention?.repeatRenterRate ?? 0}%
              </span>
              <span className="text-[10px] text-emerald-400/80 mt-1 block">
                Across {data.retention?.distinctCustomers ?? 0} verified accounts
              </span>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[10px] font-mono text-[#9a9995] uppercase block">Avg Lifetime Value (LTV)</span>
              <span className="text-2xl font-bold font-mono text-[#d8b36a] mt-1 block">
                ₹{Number(data.retention?.avgLtv || 0).toLocaleString("en-IN")}
              </span>
              <span className="text-[10px] text-[#d8b36a]/80 mt-1 block">Per distinct customer in window</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[#9a9995]">KYC Approval Rate</span>
              <span className="font-mono text-[#f5f1e8] font-bold">
                {data.kycMetrics?.approvedCount ?? 0} / {data.kycMetrics?.totalSubmissions ?? 0} submissions
              </span>
            </div>
            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-400 h-full transition-all"
                style={{ width: `${data.kycMetrics?.approvedPercent ?? 0}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-[#9a9995] font-mono">
              <span>{data.kycMetrics?.approvedPercent ?? 0}% verified</span>
              <span>{data.kycMetrics?.manualPercent ?? 0}% pending / manual</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
