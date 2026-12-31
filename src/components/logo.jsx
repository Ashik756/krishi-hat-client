import Link from "next/link";
import { FaLeaf } from "react-icons/fa6";
import { cn } from "@/lib/utils";

export function Logo({ className }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 text-primary", className)}>
      <FaLeaf className="h-5 w-5" />
      <span className="font-display text-2xl font-bold tracking-tight">KrishiHaat</span>
    </Link>
  );
}
