import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  PlusCircle,
  Package,
  Sprout,
  Users,
  Receipt,
} from "lucide-react";

export const DASHBOARD_MENUS = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
    { label: "Payment History", href: "/dashboard/user/payments", icon: CreditCard },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    { label: "Add Batch", href: "/dashboard/operator/add-batch", icon: PlusCircle },
    { label: "My Batches", href: "/dashboard/operator/my-batches", icon: Package },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Crops", href: "/dashboard/admin/crops", icon: Sprout },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { label: "All Batches", href: "/dashboard/admin/batches", icon: Package },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: Receipt },
  ],
};
