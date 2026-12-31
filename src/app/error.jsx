"use client";

import Link from "next/link";
import { FaArrowRotateRight, FaHouse, FaSeedling, FaTriangleExclamation } from "react-icons/fa6";
import { Button } from "@/components/ui/button";

export default function GlobalError({ reset }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-lg border border-border/80 bg-white p-8 text-center shadow-card">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-container text-on-accent-container">
          <FaTriangleExclamation className="h-7 w-7" />
        </span>
        <p className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-primary">
          <FaSeedling className="h-3.5 w-3.5" />
          Unexpected harvest interruption
        </p>
        <h1 className="mt-2 text-3xl font-bold leading-tight">Something Went Wrong in the Field</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted-foreground">
          We could not finish loading this page. Check your connection and try again — your
          account and orders are safe.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button type="button" size="lg" onClick={() => reset()} className="sm:w-44">
            <FaArrowRotateRight className="h-4 w-4" />
            Try Again
          </Button>
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-primary px-6 text-base font-bold text-primary transition-colors hover:bg-primary-container sm:w-44"
          >
            <FaHouse className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
