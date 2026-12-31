import Link from "next/link";
import { Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 text-primary", className)}>
      <Leaf className="h-6 w-6" strokeWidth={2.2} />
      <span className="font-display text-2xl font-bold tracking-tight">KrishiHaat</span>
    </Link>
  );
}
