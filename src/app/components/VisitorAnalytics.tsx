"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

const EXCLUDED_PATHS = /^\/(admin|reset-password)(\/|$)/;

// Email links from Supabase carry login tokens in the hash or in ?code=, on any page.
// Those must never end up in the statistics.
function removePrivateData(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url, window.location.origin);
  if (EXCLUDED_PATHS.test(url.pathname)) return null;

  url.hash = "";
  url.searchParams.delete("code");
  return { ...event, url: url.toString() };
}

export default function VisitorAnalytics() {
  return <Analytics beforeSend={removePrivateData} />;
}
