import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  Building2,
  ClipboardList,
  DollarSign,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquare,
  TrendingUp,
  Users,
} from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard", exact: true },
  { to: "/students", icon: Users, label: "Students" },
  { to: "/batches", icon: BookOpen, label: "Batches" },
  { to: "/attendance", icon: ClipboardList, label: "Attendance" },
  { to: "/fees-recall", icon: DollarSign, label: "Fees Recall" },
  { to: "/income-expenses", icon: TrendingUp, label: "Income / Expenses" },
  { to: "/quiz", icon: HelpCircle, label: "Online Quiz" },
  { to: "/chat", icon: MessageSquare, label: "Chat Us" },
  { to: "/academy-info", icon: Building2, label: "Academy Info" },
];

export default function Sidebar() {
  const { identity, login, clear, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-foreground">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-border">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
          <GraduationCap className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider">
            English Vision
          </p>
          <p className="text-sm font-bold text-white leading-tight">Academy</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.to
              : pathname.startsWith(item.to);
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  data-ocid={`nav.${item.label.toLowerCase().replace(/[^a-z0-9]/g, "_")}.link`}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-white"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Auth */}
      <div className="border-t border-sidebar-border p-4">
        {identity ? (
          <div className="space-y-2">
            <p className="text-xs text-sidebar-foreground/50 truncate px-1">
              {identity.getPrincipal().toString().slice(0, 20)}...
            </p>
            <button
              type="button"
              onClick={() => clear()}
              data-ocid="auth.logout.button"
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => login()}
            disabled={isLoggingIn}
            data-ocid="auth.login.button"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {isLoggingIn ? "Connecting..." : "Sign In"}
          </button>
        )}
      </div>
    </aside>
  );
}
