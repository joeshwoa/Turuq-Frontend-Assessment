import type { Metadata } from "next";
import { Settings as SettingsIcon } from "lucide-react";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Settings · Turuq Warehouse Console" };

export default function SettingsPage() {
  return (
    <ComingSoon
      icon={SettingsIcon}
      title="Settings"
      description="Account and workspace preferences will live here — out of scope for this assessment, reachable as a placeholder per the brief."
    />
  );
}
