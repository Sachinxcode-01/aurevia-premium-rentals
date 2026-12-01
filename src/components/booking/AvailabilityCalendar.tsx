"use client";

import React, { useEffect, useRef, useState } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, CheckCircle } from "lucide-react";
import { getTodayIST } from "@/lib/utils/currency";

interface AvailabilityCalendarProps {
  productId?: string;
  productName?: string;
  bookedDates?: string[];
  onDateSelect?: (startDate: string, endDate: string) => void;
}

function getMsUntilNextISTMidnight(): number {
  const now = new Date();
  const istString = now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
  const istNow = new Date(istString);
  const nextMidnight = new Date(istNow);
  nextMidnight.setHours(24, 0, 5, 0);
  return Math.max(1000, nextMidnight.getTime() - istNow.getTime());
}

export default function AvailabilityCalendar({
  productId,
  productName = "Camera Equipment",
  bookedDates = [],
  onDateSelect,
}: AvailabilityCalendarProps) {
  const [todayIST, setTodayIST] = useState<string>(() => getTodayIST());
  const [todayYear, todayMonth] = todayIST.split("-").map(Number);

  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(todayYear, todayMonth - 1, 1)
  );
  const [selectedStart, setSelectedStart] = useState<string | null>(null);
  const [selectedEnd, setSelectedEnd] = useState<string | null>(null);
  const [rangeError, setRangeError] = useState<string | null>(null);
  const [liveCheckStatus, setLiveCheckStatus] = useState<string | null>(null);

  const activeRequestRef = useRef<{
    seq: number;
    productId?: string;
    start: string | null;
    end: string | null;
    controller?: AbortController;
  }>({ seq: 0, productId, start: null, end: null });

  // Refresh todayIST at each IST day boundary and when tab regains focus
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const syncIST = () => {
      const latest = getTodayIST();
      setTodayIST((prev) => (prev === latest ? prev : latest));
      timeoutId = setTimeout(syncIST, getMsUntilNextISTMidnight());
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        const latest = getTodayIST();
        setTodayIST((prev) => (prev === latest ? prev : latest));
      }
    };
    timeoutId = setTimeout(syncIST, getMsUntilNextISTMidnight());
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // Invalidate any pending check when productId changes
  useEffect(() => {
    activeRequestRef.current.controller?.abort();
    activeRequestRef.current = {
      seq: activeRequestRef.current.seq + 1,
      productId,
      start: selectedStart,
      end: selectedEnd,
    };
    setRangeError(null);
    setLiveCheckStatus(null);
  }, [productId, selectedStart, selectedEnd]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const isCurrentOrPastMonth =
    year < todayYear || (year === todayYear && month <= todayMonth - 1);

  const rangeContainsBookedDate = (startStr: string, endStr: string) => {
    const startMs = new Date(startStr).getTime();
    const endMs = new Date(endStr).getTime();
    return bookedDates.some((bd) => {
      const bdMs = new Date(bd).getTime();
      return bdMs >= startMs && bdMs <= endMs;
    });
  };

  const invalidatePendingChecks = (nextStart: string | null, nextEnd: string | null) => {
    activeRequestRef.current.controller?.abort();
    const nextSeq = activeRequestRef.current.seq + 1;
    activeRequestRef.current = {
      seq: nextSeq,
      productId,
      start: nextStart,
      end: nextEnd,
    };
    return nextSeq;
  };

  const verifyRangeLive = async (startStr: string, endStr: string, seq: number) => {
    if (!productId) return;
    const controller = new AbortController();
    activeRequestRef.current.controller = controller;

    try {
      const res = await fetch(
        `/api/v1/availability?equipmentId=${encodeURIComponent(productId)}&pickupDate=${encodeURIComponent(startStr)}&returnDate=${encodeURIComponent(endStr)}`,
        { signal: controller.signal }
      );
      if (!res.ok) return;
      const json = await res.json();

      // Apply response only if product and dates still match the active selection
      const current = activeRequestRef.current;
      if (
        current.seq !== seq ||
        current.productId !== productId ||
        current.start !== startStr ||
        current.end !== endStr
      ) {
        return;
      }

      const available = json?.data?.isAvailable;
      const availableUnits = json?.data?.availableUnits;
      if (available === false) {
        setRangeError(json?.data?.reason || "Selected dates are unavailable in live inventory.");
        setLiveCheckStatus(null);
      } else if (typeof availableUnits === "number") {
        setRangeError(null);
        setLiveCheckStatus(`${availableUnits} unit(s) available for selected dates`);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      // Non-blocking UI hint; authoritative validation happens at order/booking creation
    }
  };

  const handleDateClick = (dayStr: string) => {
    const currentTodayIST = getTodayIST();
    if (currentTodayIST !== todayIST) {
      setTodayIST(currentTodayIST);
    }

    if (dayStr < currentTodayIST || bookedDates.includes(dayStr)) {
      if (dayStr < currentTodayIST) {
        invalidatePendingChecks(null, null);
        setSelectedStart(null);
        setSelectedEnd(null);
        setRangeError("Past dates cannot be selected.");
        setLiveCheckStatus(null);
      }
      return;
    }

    setRangeError(null);
    setLiveCheckStatus(null);

    if (!selectedStart || (selectedStart && selectedEnd) || selectedStart < currentTodayIST) {
      invalidatePendingChecks(dayStr, null);
      setSelectedStart(dayStr);
      setSelectedEnd(null);
    } else {
      if (dayStr >= selectedStart) {
        if (rangeContainsBookedDate(selectedStart, dayStr)) {
          invalidatePendingChecks(dayStr, null);
          setRangeError("Selected range overlaps with booked dates. Please choose another window.");
          setSelectedStart(dayStr);
          setSelectedEnd(null);
          return;
        }
        const seq = invalidatePendingChecks(selectedStart, dayStr);
        setSelectedEnd(dayStr);
        if (onDateSelect) onDateSelect(selectedStart, dayStr);
        void verifyRangeLive(selectedStart, dayStr, seq);
      } else {
        invalidatePendingChecks(dayStr, null);
        setSelectedStart(dayStr);
        setSelectedEnd(null);
      }
    }
  };

  const isSelected = (dayStr: string) => {
    if (dayStr === selectedStart || dayStr === selectedEnd) return true;
    if (selectedStart && selectedEnd) {
      return dayStr >= selectedStart && dayStr <= selectedEnd;
    }
    return false;
  };

  return (
    <div className="bg-[#121212] border border-white/10 rounded-xl p-5 shadow-2xl space-y-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <CalendarIcon className="text-gold-champagne" size={18} />
          <div>
            <h4 className="text-sm font-semibold text-white font-mono uppercase tracking-wider">
              Live Availability Grid
            </h4>
            <p className="text-[10px] text-gray-400 font-sans">
              Select dates (IST) to check vault availability for {productName}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={isCurrentOrPastMonth}
            onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
            className="p-1.5 hover:bg-white/10 rounded text-gray-400 hover:text-white transition disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label="Previous month"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-xs font-bold text-gold-champagne font-mono uppercase tracking-widest px-2">
            {monthNames[month]} {year}
          </span>
          <button
            type="button"
            onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
            className="p-1.5 hover:bg-white/10 rounded text-gray-400 hover:text-white transition"
            aria-label="Next month"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 text-[10px] uppercase font-mono tracking-wider pt-1 text-gray-400">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
          <span>Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-gold-champagne"></span>
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500"></span>
          <span>Booked</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 text-center font-mono text-xs">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="text-[9px] uppercase tracking-widest text-gray-500 font-bold py-1">
            {day}
          </div>
        ))}

        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} className="h-9" />
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const dayNum = i + 1;
          const dayStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
          const isPast = dayStr < todayIST;
          const isBooked = bookedDates.includes(dayStr);
          const isDisabled = isPast || isBooked;
          const active = isSelected(dayStr);

          return (
            <button
              key={dayStr}
              type="button"
              disabled={isDisabled}
              onClick={() => handleDateClick(dayStr)}
              className={`h-9 rounded-lg flex items-center justify-center text-xs transition relative ${
                isBooked
                  ? "bg-rose-500/15 text-rose-400/70 line-through cursor-not-allowed"
                  : isPast
                  ? "text-gray-600/40 cursor-not-allowed"
                  : active
                  ? "bg-gold-champagne text-obsidian font-bold shadow-lg"
                  : "hover:bg-white/10 text-gray-300"
              }`}
            >
              {dayNum}
            </button>
          );
        })}
      </div>

      {rangeError && (
        <div className="text-[11px] font-mono text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
          {rangeError}
        </div>
      )}

      {selectedStart && (
        <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs font-mono">
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle size={14} />
            <span>
              {selectedStart} {selectedEnd ? `→ ${selectedEnd}` : "(Select return date)"}
            </span>
          </div>
          {liveCheckStatus && <span className="text-[10px] text-gold-champagne">{liveCheckStatus}</span>}
        </div>
      )}
    </div>
  );
}
