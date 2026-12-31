"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Temporary Step 2 test page — replaced by real role dashboards in Step 3.
export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [profile, setProfile] = useState(null);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login?redirect=/dashboard");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session) return;
    apiFetch("/api/users/me")
      .then(setProfile)
      .catch((err) => setApiError(err.message));
  }, [session]);

  async function handleLogout() {
    await authClient.signOut();
    toast.success("Logged out");
    router.replace("/");
  }

  if (isPending || !session) {
    return <main className="py-24 text-center text-muted-foreground">Loading...</main>;
  }

  const user = session.user;

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Logged in — Step 2 test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p><span className="font-semibold">Name:</span> {user.name}</p>
          <p><span className="font-semibold">Email:</span> {user.email}</p>
          <p><span className="font-semibold">Role:</span> {user.role}</p>
          <p><span className="font-semibold">Verified:</span> {String(user.isVerified)}</p>

          <div className="rounded-md bg-surface-low p-3">
            <p className="mb-1 font-semibold">JWT protected API test (/api/users/me)</p>
            {apiError ? (
              <p className="text-destructive">{apiError}</p>
            ) : profile ? (
              <p className="text-muted-foreground">
                OK — {profile.name} ({profile.role}), phone: {profile.phone || "—"}
              </p>
            ) : (
              <p className="text-muted-foreground">Calling API...</p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => router.push("/")}>Back to Home</Button>
            <Button onClick={handleLogout}>Logout</Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
