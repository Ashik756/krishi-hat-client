"use client";

import { useEffect, useState } from "react";
import { FaUserCheck, FaUserSlash, FaUsers } from "react-icons/fa6";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { UserAvatar } from "@/components/user-avatar";
import { RoleBadge } from "@/components/role-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardAccess } from "@/components/layout/dashboard-access";

const ROLE_FILTERS = [
  { label: "All Users", value: "all" },
  { label: "Users", value: "user" },
  { label: "Operators", value: "operator" },
  { label: "Admins", value: "admin" },
];

export default function AdminUsersPage() {
  const { ready } = useDashboardAccess();
  const [roleFilter, setRoleFilter] = useState("all");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    apiFetch(`/api/admin/users?role=${encodeURIComponent(roleFilter)}`)
      .then((data) => {
        if (!cancelled) setUsers(data);
      })
      .catch((err) => {
        if (!cancelled) toast.error(err.message || "Failed to load users");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [roleFilter, ready]);

  async function handleVerification(user) {
    setUpdatingId(user._id);
    try {
      const updated = await apiFetch(`/api/admin/users/${user._id}/verify`, {
        method: "PATCH",
        body: { isVerified: !user.isVerified },
      });
      setUsers((prev) =>
        prev.map((item) => (item._id === user._id ? { ...item, ...updated } : item)),
      );
      toast.success(updated.isVerified ? "Operator verified" : "Operator verification removed");
    } catch (err) {
      toast.error(err.message || "Could not update verification");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Manage Users</h1>
        <p className="mt-1 text-muted-foreground">
          Review all platform members and verify farmer groups before they can post harvest
          batches.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {ROLE_FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => {
              if (filter.value === roleFilter) return;
              setLoading(true);
              setRoleFilter(filter.value);
            }}
            className={cn(
              "cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold transition-colors",
              roleFilter === filter.value
                ? "bg-primary text-on-primary"
                : "border border-border bg-white text-foreground/75 hover:bg-surface-low",
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-border/70 bg-white shadow-card">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <Skeleton className="h-5 flex-1" />
                <Skeleton className="hidden h-5 w-24 sm:block" />
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <FaUsers className="h-10 w-10 text-primary" />
            <h2 className="text-xl font-bold">No users found</h2>
            <p className="text-sm text-muted-foreground">
              There are no accounts matching this role filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-border/70 bg-surface-low text-xs font-bold text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">District</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3">Verification</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id} className="border-b border-border/50 last:border-0">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <UserAvatar user={user} />
                        <div className="min-w-0">
                          <p className="truncate font-bold">{user.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                          {user.role === "operator" && user.farmName && (
                            <p className="truncate text-xs text-primary">{user.farmName}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{user.district || "—"}</td>
                    <td className="px-5 py-3 text-muted-foreground">{formatDate(user.createdAt)}</td>
                    <td className="px-5 py-3">
                      {user.role === "operator" ? (
                        <span
                          className={
                            user.isVerified
                              ? "inline-flex rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-bold text-[#166534]"
                              : "inline-flex rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E]"
                          }
                        >
                          {user.isVerified ? "Verified" : "Waiting for verification"}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {user.role === "operator" ? (
                        <Button
                          variant={user.isVerified ? "outline" : "default"}
                          size="sm"
                          disabled={updatingId === user._id}
                          onClick={() => handleVerification(user)}
                        >
                          {user.isVerified ? (
                            <>
                              <FaUserSlash className="h-3 w-3" />
                              {updatingId === user._id ? "Saving..." : "Unverify"}
                            </>
                          ) : (
                            <>
                              <FaUserCheck className="h-3 w-3" />
                              {updatingId === user._id ? "Saving..." : "Verify"}
                            </>
                          )}
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">Not applicable</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
