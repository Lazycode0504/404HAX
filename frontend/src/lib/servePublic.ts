import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

/**
 * Reads an unmodified asset from the root `public/` directory
 * so the friend's landing pages and styles are served verbatim with HTTP 200.
 */
export function servePublicFile(filename: string, contentType: string): Response {
  const candidates = [
    path.resolve(process.cwd(), "..", "public", filename),
    path.resolve(process.cwd(), "public", filename),
  ];

  const target = candidates.find((candidate) => existsSync(candidate));
  if (!target) {
    return new Response(`Missing public asset: ${filename}`, {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const body = readFileSync(target);
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "no-cache",
    },
  });
}
