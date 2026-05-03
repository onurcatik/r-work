export const publicNavigation = [
  { label: "Gigs", href: "/gigs" },
  { label: "Categories", href: "/gigs?category=Web%20Development" },
  { label: "Freelancers", href: "/freelancers" },
  { label: "Become a Seller", href: "/auth/register" },
  { label: "Job Requests", href: "/jobs" }
];

const workspaceItems = [
  {
    label: "Dashboard",
    href: "/app/dashboard"
  },
  {
    label: "Buy Services",
    href: "/gigs"
  },
  {
    label: "Freelancers",
    href: "/freelancers"
  },
  {
    label: "Messages",
    href: "/app/messages"
  },
  {
    label: "Notifications",
    href: "/app/notifications"
  },
  {
    label: "My Orders",
    href: "/app/dashboard"
  },
  {
    label: "My Gigs",
    href: "/gigs"
  },
  {
    label: "Earnings",
    href: "/app/earnings"
  },
  {
    label: "Create Gig",
    href: "/app/onboarding"
  },
  {
    label: "Special Job Requests",
    href: "/jobs"
  },
  {
    label: "My Job Requests",
    href: "/app/jobs"
  },
  {
    label: "Proposal Builder",
    href: "/app/proposals/new"
  },
  {
    label: "Reviews",
    href: "/app/reviews"
  },
  {
    label: "Disputes",
    href: "/app/disputes"
  }
];

export const adminNavigation = [
  { label: "Overview", href: "/admin" },
  { label: "Categories", href: "/admin/categories" },
  { label: "Moderation", href: "/admin/moderation" },
  { label: "Settings", href: "/admin/settings" },
  { label: "Platform", href: "/admin/platform" }
];

export function getWorkspaceNavigation(role) {
  return workspaceItems;
}
