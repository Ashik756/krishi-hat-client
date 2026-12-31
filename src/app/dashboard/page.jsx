"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function DashboardIndex() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session) router.replace("/login?redirect=/dashboard");
    else router.replace(`/dashboard/${session.user.role || "user"}`);
  }, [session, isPending, router]);

  return <div className="py-24 text-center text-muted-foreground">Redirecting...</div>;
}
