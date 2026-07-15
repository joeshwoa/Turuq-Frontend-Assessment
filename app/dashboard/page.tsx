import type { Metadata } from "next";
import { LayoutDashboard } from "lucide-react";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = { title: "Dashboard · Turuq Warehouse Console" };

export default function DashboardPage() {
  return (
    <ComingSoon
      icon={LayoutDashboard}
      title="Dashboard"
      description="Warehouse-wide stats and activity will live here — out of scope for this assessment, reachable as a placeholder per the brief."
    />
  );
}
