"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Checks for new messages every few seconds while the tab is visible.
export default function AutoRefresh({ seconds = 8 }) {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);

  return null;
}