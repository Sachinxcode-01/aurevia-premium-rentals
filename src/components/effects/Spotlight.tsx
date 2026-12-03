"use client";

import React, { useEffect, useRef } from "react";

interface SpotlightProps {
  className?: string;
  fill?: string;
}

export default function Spotlight({
  className = "",
  fill = "rgba(212, 175, 55, 0.08)",
}: SpotlightProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(hover: none)").matches;
    if (reducedMotion || isTouch) return;

    let rafId = 0;
    let nextX = 0;
    let nextY = 0;

    const update = () => {
      rafId = 0;
      if (overlayRef.current) {
        overlayRef.current.style.background = `radial-gradient(650px circle at ${nextX}px ${nextY}px, ${fill}, transparent 80%)`;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      nextX = e.clientX;
      nextY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [fill]);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-30 transition-opacity duration-300 ${className}`}
    />
  );
}
