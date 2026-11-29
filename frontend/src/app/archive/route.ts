import { servePublicFile } from "@/lib/servePublic";

export const dynamic = "force-static";

export function GET() {
  return servePublicFile("archive.html", "text/html; charset=utf-8");
}
