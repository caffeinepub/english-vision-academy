import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import Sidebar from "./components/Sidebar";
import AcademyInfo from "./pages/AcademyInfo";
import Attendance from "./pages/Attendance";
import Batches from "./pages/Batches";
import ChatUs from "./pages/ChatUs";
import Dashboard from "./pages/Dashboard";
import FeesRecall from "./pages/FeesRecall";
import IncomeExpenses from "./pages/IncomeExpenses";
import OnlineQuiz from "./pages/OnlineQuiz";
import Students from "./pages/Students";

function Layout() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 ml-64 min-h-screen">
        <Outlet />
      </main>
      <Toaster />
    </div>
  );
}

const rootRoute = createRootRoute({ component: Layout });

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Dashboard,
});
const studentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/students",
  component: Students,
});
const batchesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/batches",
  component: Batches,
});
const attendanceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/attendance",
  component: Attendance,
});
const feesRecallRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/fees-recall",
  component: FeesRecall,
});
const incomeExpensesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/income-expenses",
  component: IncomeExpenses,
});
const quizRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/quiz",
  component: OnlineQuiz,
});
const chatRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/chat",
  component: ChatUs,
});
const academyInfoRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/academy-info",
  component: AcademyInfo,
});

const routeTree = rootRoute.addChildren([
  dashboardRoute,
  studentsRoute,
  batchesRoute,
  attendanceRoute,
  feesRecallRoute,
  incomeExpensesRoute,
  quizRoute,
  chatRoute,
  academyInfoRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
    </>
  );
}
