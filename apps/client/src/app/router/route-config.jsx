import { lazy, Suspense } from "react";
import { AdminLayout } from "@/app/layouts/AdminLayout.jsx";
import { PublicLayout } from "@/app/layouts/PublicLayout.jsx";
import { WorkspaceLayout } from "@/app/layouts/WorkspaceLayout.jsx";
import { LoadingState } from "@/shared/ui/index.js";
import {
  AdminGuard,
  AuthenticatedGuard,
  PublicOnlyGuard
} from "./guards.jsx";

const HomePage = lazy(() => import("@/features/home/pages/HomePage.jsx"));
const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage.jsx"));
const RegisterPage = lazy(() => import("@/features/auth/pages/RegisterPage.jsx"));
const ForgotPasswordPage = lazy(() =>
  import("@/features/auth/pages/ForgotPasswordPage.jsx")
);
const VerifyEmailPage = lazy(() =>
  import("@/features/auth/pages/VerifyEmailPage.jsx")
);
const SessionExpiredPage = lazy(() =>
  import("@/features/auth/pages/SessionExpiredPage.jsx")
);
const DashboardPage = lazy(() =>
  import("@/features/dashboard/pages/RoleDashboardPage.jsx")
);
const OnboardingPage = lazy(() =>
  import("@/features/onboarding/pages/OnboardingPage.jsx")
);
const ProjectSearchPage = lazy(() =>
  import("@/features/project/pages/ProjectSearchPage.jsx")
);
const ProjectDetailPage = lazy(() =>
  import("@/features/project/pages/ProjectDetailPage.jsx")
);
const JobRequestsWorkspacePage = lazy(() =>
  import("@/features/project/pages/JobRequestsWorkspacePage.jsx")
);
const JobRequestCreatePage = lazy(() =>
  import("@/features/project/pages/JobRequestCreatePage.jsx")
);
const ProjectApplicationsPage = lazy(() =>
  import("@/features/project/pages/ProjectApplicationsPage.jsx")
);
const FreelancerSearchPage = lazy(() =>
  import("@/features/user/pages/FreelancerSearchPage.jsx")
);
const FreelancerProfilePage = lazy(() =>
  import("@/features/profile/pages/FreelancerProfilePage.jsx")
);
const GigSearchPage = lazy(() => import("@/features/gig/pages/GigSearchPage.jsx"));
const GigDetailPage = lazy(() => import("@/features/gig/pages/GigDetailPage.jsx"));
const ProposalCreatePage = lazy(() =>
  import("@/features/proposal/pages/ProposalCreatePage.jsx")
);
const ContractDetailPage = lazy(() =>
  import("@/features/contract/pages/ContractDetailPage.jsx")
);
const CheckoutPage = lazy(() =>
  import("@/features/payment/pages/CheckoutPage.jsx")
);
const EarningsPage = lazy(() =>
  import("@/features/payment/pages/EarningsPage.jsx")
);
const MessagesPage = lazy(() =>
  import("@/features/message/pages/MessagesPage.jsx")
);
const NotificationsPage = lazy(() =>
  import("@/features/notification/pages/NotificationsPage.jsx")
);
const ReviewsPage = lazy(() =>
  import("@/features/review/pages/ReviewsPage.jsx")
);
const DisputesPage = lazy(() =>
  import("@/features/dispute/pages/DisputesPage.jsx")
);
const AdminDashboardPage = lazy(() =>
  import("@/features/admin/pages/AdminDashboardPage.jsx")
);
const ModerationPage = lazy(() =>
  import("@/features/admin/pages/ModerationPage.jsx")
);
const CategoryManagementPage = lazy(() =>
  import("@/features/category/pages/CategoryManagementPage.jsx")
);
const PlatformSettingsPage = lazy(() =>
  import("@/features/admin/pages/PlatformSettingsPage.jsx")
);

function suspense(element) {
  return (
    <Suspense fallback={<LoadingState message="Loading page..." />}>
      {element}
    </Suspense>
  );
}

export const routeConfig = [
  {
    path: "/",
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: suspense(<HomePage />)
      },
      {
        path: "projects",
        element: suspense(<ProjectSearchPage />)
      },
      {
        path: "jobs",
        element: suspense(<ProjectSearchPage />)
      },
      {
        path: "projects/:projectId",
        element: suspense(<ProjectDetailPage />)
      },
      {
        path: "jobs/:projectId",
        element: suspense(<ProjectDetailPage />)
      },
      {
        path: "freelancers",
        element: suspense(<FreelancerSearchPage />)
      },
      {
        path: "freelancers/:profileId",
        element: suspense(<FreelancerProfilePage />)
      },
      {
        path: "gigs",
        element: suspense(<GigSearchPage />)
      },
      {
        path: "gigs/:gigId",
        element: suspense(<GigDetailPage />)
      }
    ]
  },
  {
    path: "/auth",
    element: <PublicOnlyGuard />,
    children: [
      {
        path: "login",
        element: suspense(<LoginPage />)
      },
      {
        path: "register",
        element: suspense(<RegisterPage />)
      },
      {
        path: "forgot-password",
        element: suspense(<ForgotPasswordPage />)
      },
      {
        path: "verify-email",
        element: suspense(<VerifyEmailPage />)
      }
    ]
  },
  {
    path: "/auth/session-expired",
    element: suspense(<SessionExpiredPage />)
  },
  {
    path: "/app",
    element: <AuthenticatedGuard />,
    children: [
      {
        element: <WorkspaceLayout />,
        children: [
          {
            path: "dashboard",
            element: suspense(<DashboardPage />)
          },
          {
            path: "onboarding",
            element: suspense(<OnboardingPage />)
          },
          {
            path: "messages",
            element: suspense(<MessagesPage />)
          },
          {
            path: "notifications",
            element: suspense(<NotificationsPage />)
          },
          {
            path: "contracts/:contractId",
            element: suspense(<ContractDetailPage />)
          },
          {
            path: "reviews",
            element: suspense(<ReviewsPage />)
          },
          {
            path: "disputes",
            element: suspense(<DisputesPage />)
          },
          {
            path: "proposals/new",
            element: suspense(<ProposalCreatePage />)
          },
          {
            path: "earnings",
            element: suspense(<EarningsPage />)
          },
          {
            path: "payments/checkout",
            element: suspense(<CheckoutPage />)
          },
          {
            path: "jobs",
            element: suspense(<JobRequestsWorkspacePage />)
          },
          {
            path: "jobs/new",
            element: suspense(<JobRequestCreatePage />)
          },
          {
            path: "jobs/:projectId/applications",
            element: suspense(<ProjectApplicationsPage />)
          }
        ]
      }
    ]
  },
  {
    path: "/admin",
    element: <AdminGuard />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: suspense(<AdminDashboardPage />)
          },
          {
            path: "moderation",
            element: suspense(<ModerationPage />)
          },
          {
            path: "categories",
            element: suspense(<CategoryManagementPage />)
          },
          {
            path: "settings",
            element: suspense(<PlatformSettingsPage />)
          },
          {
            path: "platform",
            element: suspense(<PlatformSettingsPage />)
          }
        ]
      }
    ]
  }
];
