import type { ProfileField } from "@/lib/types";

/**
 * Static personal info for the 5 required home-page cards. This is
 * hard-coded on purpose — it's the candidate's own details, not data that
 * belongs behind an API call.
 */
export const profileFields: ProfileField[] = [
  { key: "name", label: "Name", value: "Joshua", icon: "user" },
  { key: "age", label: "Age", value: "24", icon: "calendar" },
  {
    key: "email",
    label: "Email Address",
    value: "joeshwoa.george@gmail.com",
    icon: "mail",
  },
  {
    key: "phone",
    label: "Phone Number",
    value: "+20 012 0294 6596",
    icon: "phone",
  },
  {
    key: "education",
    label: "University & Graduation",
    value:
      "Cairo University — Faculty of Computers & Artificial Intelligence (AI Dept.), 2024, Excellent with Honors (Rank 17th)",
    icon: "graduation-cap",
  },
];
