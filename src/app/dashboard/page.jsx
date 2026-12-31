"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { FaSpinner } from "react-icons/fa6";
import { authClient } from "@/lib/auth-client";

export default function DashboardIndex() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session) router.replace("/login?redirect=/dashboard");
    else router.replace(`/dashboard/${session.user.role || "user"}`);
  }, [session, isPending, router]);

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2.5 py-24 text-sm font-semibold text-muted-foreground"
    >
      <FaSpinner className="h-4 w-4 animate-spin text-primary" />
      Redirecting to your dashboard…
    </div>
  );
}
