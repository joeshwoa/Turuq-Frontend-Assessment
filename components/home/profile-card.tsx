import { User, Calendar, Mail, Phone, GraduationCap, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { ProfileField } from "@/lib/types";

const ICONS: Record<ProfileField["icon"], LucideIcon> = {
  user: User,
  calendar: Calendar,
  mail: Mail,
  phone: Phone,
  "graduation-cap": GraduationCap,
};

/** One of the 5 required home-page info cards. Plain presentational — safe as a Server Component. */
export function ProfileCard({ field }: { field: ProfileField }) {
  const Icon = ICONS[field.icon];

  return (
    <Card className="h-full border-border/60 bg-card/80 backdrop-blur-sm transition-shadow hover:shadow-lg hover:shadow-primary/5">
      <CardContent className="flex h-full flex-col gap-3 p-5">
        <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {field.label}
          </p>
          <p className="mt-1 text-balance text-base font-semibold leading-snug break-words">
            {field.value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
