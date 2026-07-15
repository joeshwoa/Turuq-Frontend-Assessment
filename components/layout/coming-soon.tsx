import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

/**
 * Shared "coming soon" screen for the nav placeholders the brief asks for
 * ("include placeholders for future pages like Dashboard, Settings").
 * These are intentionally *not* built out — the brief scopes this
 * assessment to Home + Products — but a real, reachable stub page reads
 * more finished than a dead/disabled nav link.
 */
export function ComingSoon({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <div>
        <div className="flex items-center justify-center gap-2">
          <h1 className="text-lg font-semibold">{title}</h1>
          <Badge variant="outline">Soon</Badge>
        </div>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
