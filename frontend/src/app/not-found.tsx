// src/app/not-found.tsx
// GATE 1 CRITICAL: Next.js App Router automatically serves this with HTTP 404
// for ANY unmatched route — single-segment (/nope) AND nested (/a/b/c).
// DO NOT add a client-side redirect here. Never return 200.

import InsertDisk404 from "@/components/InsertDisk404";

export default function NotFound() {
  return <InsertDisk404 />;
}
