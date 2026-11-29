import type { Metadata } from "next";
import Member2Preview from "@/dev/Member2Preview";

export const metadata: Metadata = {
  title: "Member 2 Preview — Insert Disk 404",
  robots: { index: false, follow: false },
};

export default function Member2PreviewPage() {
  return <Member2Preview />;
}
