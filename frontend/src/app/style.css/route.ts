import { servePublicFile } from "@/lib/servePublic";

export const dynamic = "force-static";

export function GET() {
  return servePublicFile("style.css", "text/css; charset=utf-8");
}
