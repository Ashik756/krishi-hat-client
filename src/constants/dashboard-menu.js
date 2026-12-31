import { FaTableColumns, FaCartShopping, FaCreditCard, FaCirclePlus, FaBoxOpen, FaSeedling, FaUsers, FaReceipt } from "react-icons/fa6";

export const DASHBOARD_MENUS = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: FaTableColumns },
    { label: "My Orders", href: "/dashboard/user/orders", icon: FaCartShopping },
    { label: "Payment History", href: "/dashboard/user/payments", icon: FaCreditCard },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: FaTableColumns },
    { label: "Add Batch", href: "/dashboard/operator/add-batch", icon: FaCirclePlus },
    { label: "My Batches", href: "/dashboard/operator/my-batches", icon: FaBoxOpen },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: FaTableColumns },
    { label: "Manage Crops", href: "/dashboard/admin/crops", icon: FaSeedling },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: FaUsers },
    { label: "All Batches", href: "/dashboard/admin/batches", icon: FaBoxOpen },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: FaReceipt },
  ],
};
