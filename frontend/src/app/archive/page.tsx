import type { Metadata } from "next";
import HubShell from "@/components/HubShell";

export const metadata: Metadata = {
  title: "ARCHIVE.DIR | Insert Disk 404",
};

export default function ArchivePage() {
  return <HubShell view="archive" />;
}
