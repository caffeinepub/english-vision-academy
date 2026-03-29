import { Button } from "@/components/ui/button";
import { LogIn, ShieldAlert } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

export default function AdminGuard({
  children,
}: { children: React.ReactNode }) {
  const { identity, login } = useInternetIdentity();
  const { data: isAdmin, isLoading } = useIsAdmin();

  if (!identity) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <LogIn className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-lg font-semibold">Sign In Required</h2>
        <p className="text-sm text-muted-foreground">
          Please sign in to access this page.
        </p>
        <Button onClick={() => login()} data-ocid="guard.login.button">
          Sign In
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <ShieldAlert className="h-12 w-12 text-destructive" />
        <h2 className="text-lg font-semibold">Access Restricted</h2>
        <p className="text-sm text-muted-foreground">
          This page is only accessible to administrators.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
