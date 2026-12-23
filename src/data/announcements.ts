export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  date: string;
  audience: string;
  status: "Published";
  tone: "blue" | "gold" | "indigo";
}

/**
 * Existing static organisation announcements shared across Dashboard,
 * Announcements page, and AppShell Notifications popover.
 */
export const staticAnnouncements: AnnouncementItem[] = [
  {
    id: "ANN-001",
    title: "Winter term timetable updated",
    body: "The December schedule is now available. Review your assigned sessions.",
    date: "19 Dec",
    audience: "All families",
    status: "Published",
    tone: "blue",
  },
  {
    id: "ANN-002",
    title: "Term 1 results published",
    body: "Term assessment results are available in Examinations.",
    date: "18 Dec",
    audience: "Students & parents",
    status: "Published",
    tone: "gold",
  },
  {
    id: "ANN-003",
    title: "December fee reminder",
    body: "December fee obligations are due at the end of the month.",
    date: "16 Dec",
    audience: "Guardians",
    status: "Published",
    tone: "indigo",
  },
];
