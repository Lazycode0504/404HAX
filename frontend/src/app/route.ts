import { servePublicFile } from "@/lib/servePublic";

export const dynamic = "force-static";

export function GET() {
  return servePublicFile("index.html", "text/html; charset=utf-8");
}
