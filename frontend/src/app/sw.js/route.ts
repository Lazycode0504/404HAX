import { servePublicFile } from "@/lib/servePublic";

export const dynamic = "force-static";

export function GET() {
  return servePublicFile("sw.js", "application/javascript; charset=utf-8");
}
