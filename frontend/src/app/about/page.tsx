import type { Metadata } from "next";
import HubShell from "@/components/HubShell";

export const metadata: Metadata = {
  title: "ABOUT.TXT | Insert Disk 404",
};

export default function AboutPage() {
  return <HubShell view="about" />;
}
