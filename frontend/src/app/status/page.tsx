import type { Metadata } from "next";
import HubShell from "@/components/HubShell";

export const metadata: Metadata = {
  title: "STATUS.SYS | Insert Disk 404",
};

export default function StatusPage() {
  return <HubShell view="status" />;
}
