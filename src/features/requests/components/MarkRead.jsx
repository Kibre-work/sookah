"use client";

import { useEffect } from "react";

// Runs when the chat opens (and when a new message arrives)
// and marks the other side's messages as read.
// "action" is a server action passed from the page.
export default function MarkRead({ requestId, latestId, action }) {
  useEffect(() => {
    if (latestId) action(requestId);
  }, [requestId, latestId, action]);

  return null;
}