import Link from "next/link";
import { FaHouse, FaSeedling } from "react-icons/fa6";

const FIELD_IMAGE =
  "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1200&q=80";

export default function NotFoundContent() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-12 text-center sm:px-6 lg:py-20">
      <div className="relative w-full max-w-xl">
        <div className="rounded-[28px] border border-border/80 bg-surface-low p-3 shadow-card sm:p-4">
          <div className="rounded-2xl border border-white bg-white p-2 shadow-sm sm:p-3">
            <div className="aspect-[16/10] overflow-hidden rounded-xl bg-surface-container">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={FIELD_IMAGE}
                alt="Bangladeshi farmland waiting for the next harvest season"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
        <span className="absolute -bottom-4 left-1/2 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border-4 border-background bg-primary text-on-primary shadow-card">
          <FaSeedling className="h-4 w-4" />
        </span>
      </div>

      <p className="mt-10 text-sm font-bold text-primary">Error 404</p>
      <h1 className="mt-2 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
        This Field Has Not Been Planted Yet
      </h1>
      <p className="mt-4 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
        The harvest page you are looking for may have finished its season or moved to a new
        address.
      </p>

      <div className="mt-7 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
        <Link
          href="/"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-bold text-on-primary transition-colors hover:bg-primary/90 sm:w-52"
        >
          <FaHouse className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/batches"
          className="inline-flex h-12 items-center justify-center rounded-md border border-primary bg-transparent px-6 text-sm font-bold text-primary transition-colors hover:bg-primary-container sm:w-52"
        >
          Browse Harvests
        </Link>
      </div>
    </section>
  );
}
