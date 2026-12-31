"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  FaAppleWhole,
  FaArrowRight,
  FaBottleDroplet,
  FaCarrot,
  FaCircleCheck,
  FaClock,
  FaFish,
  FaLeaf,
  FaLock,
  FaMagnifyingGlass,
  FaPepperHot,
  FaSackDollar,
  FaScaleBalanced,
  FaSeedling,
  FaShieldHalved,
  FaTruckFast,
  FaWheatAwn,
} from "react-icons/fa6";
import { apiFetch } from "@/lib/api";
import { BatchCard, BatchCardSkeleton } from "@/components/batches/batch-card";
import { Button } from "@/components/ui/button";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1461354464878-ad92f492a5a0?auto=format&fit=crop&w=1200&q=80";

const STEPS = [
  {
    title: "Choose a Harvest",
    description:
      "Browse upcoming batches by district, crop, and harvest date from verified farmer groups.",
    icon: FaMagnifyingGlass,
  },
  {
    title: "Pre-order in kg",
    description:
      "Lock in the exact weight you need at transparent farm-gate BDT pricing before picking begins.",
    icon: FaScaleBalanced,
  },
  {
    title: "Pay Securely",
    description:
      "Complete payment online with instant order confirmation and full buyer protection.",
    icon: FaLock,
  },
  {
    title: "Get It Delivered After Harvest",
    description:
      "Your share is picked on the harvest date, packed carefully, and delivered to your door.",
    icon: FaTruckFast,
  },
];

const CATEGORY_CARDS = [
  {
    name: "Fruit",
    blurb: "Himsagar, Litchi, Pineapple & Guava",
    icon: FaAppleWhole,
    tone: "bg-accent-container text-on-accent-container",
  },
  {
    name: "Vegetable",
    blurb: "Bogra Pointed Gourd & Heirloom Greens",
    icon: FaCarrot,
    tone: "bg-primary-container text-on-primary-container",
  },
  {
    name: "Rice & Grain",
    blurb: "Kajlira, Chinigura & Katari",
    icon: FaWheatAwn,
    tone: "bg-surface-low text-foreground",
  },
  {
    name: "Fish",
    blurb: "Padma Hilsa & Haor Freshwater Catch",
    icon: FaFish,
    tone: "bg-[#E0ECFF] text-[#1E40AF]",
  },
  {
    name: "Honey & Dairy",
    blurb: "Sundarbans Khalisha & Sirajganj Ghee",
    icon: FaBottleDroplet,
    tone: "bg-accent-container text-on-accent-container",
  },
  {
    name: "Spice",
    blurb: "Bogura Chilli & Sylhet Turmeric",
    icon: FaPepperHot,
    tone: "bg-primary-container text-on-primary-container",
  },
];

const WHY_POINTS = [
  {
    title: "Verified Farmer Groups",
    description:
      "Every operator is vetted by our field team before their first batch goes live.",
    icon: FaShieldHalved,
  },
  {
    title: "Picked Only When Ordered",
    description:
      "Produce stays on the tree or vine until your batch harvest date—zero cold-storage aging.",
    icon: FaClock,
  },
  {
    title: "Fair Farm-Gate Pricing",
    description:
      "Farmers earn more per kg while city households pay honest seasonal rates.",
    icon: FaSackDollar,
  },
  {
    title: "Crate-Protected Dispatch",
    description:
      "Batch-tracked crates travel directly from district collection points to city hubs.",
    icon: FaTruckFast,
  },
];

export default function Home() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/batches?limit=6&available=true&sort=newest", { auth: false })
      .then((data) => {
        if (cancelled) return;
        setBatches(data.batches || []);
        setError("");
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load harvest batches");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function retry() {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  }

  return (
    <>
      <section className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:pb-20 lg:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.2, 0, 0, 1] }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary-container px-3.5 py-1 text-xs font-bold text-on-primary-container">
            <FaCircleCheck className="h-3.5 w-3.5" />
            Verified Farmer Groups Across Bangladesh
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Pre-order This Season&apos;s Harvest, Straight From the Farmer
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Reserve upcoming harvests by the kilogram directly from verified agricultural
            cooperatives in Rajshahi, Dinajpur, Satkhira, and beyond. Pay securely online before
            picking—receive farm-fresh produce within 48 hours of harvest.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/batches"
              className="inline-flex h-12 items-center gap-2 rounded-md bg-primary px-6 text-sm font-bold text-on-primary transition-colors hover:bg-primary/90"
            >
              Browse Harvests
              <FaArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/register"
              className="inline-flex h-12 items-center rounded-md border border-primary px-6 text-sm font-bold text-primary transition-colors hover:bg-primary-container"
            >
              Sell Your Harvest
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.2, 0, 0, 1] }}
          className="relative"
        >
          <div className="overflow-hidden rounded-xl shadow-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HERO_IMAGE}
              alt="Fresh harvest produce from a Bangladeshi farm"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-md border border-border/60 bg-white/95 px-4 py-3 shadow-card backdrop-blur">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-primary">
              <FaSeedling className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold">Harvest to doorstep</p>
              <p className="text-xs text-muted-foreground">Pre-order before picking begins</p>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="border-y border-border/60 bg-surface-low/60 py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-bold sm:text-4xl">Open Harvest Batches</h2>
              <p className="mt-2 text-muted-foreground">
                Pre-order upcoming picks before orchard capacity closes.
              </p>
            </div>
            <Link
              href="/batches"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
            >
              View all batches
              <FaArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="mt-8 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              Array.from({ length: 6 }).map((_, index) => <BatchCardSkeleton key={index} />)
            ) : error ? (
              <div className="col-span-full flex flex-col items-center gap-3 rounded-lg border border-border bg-white px-6 py-14 text-center shadow-card">
                <FaLeaf className="h-9 w-9 text-primary" />
                <h3 className="text-xl font-bold">Could not load harvest batches</h3>
                <p className="max-w-sm text-sm text-muted-foreground">{error}</p>
                <Button variant="outline" onClick={retry} className="mt-2">
                  Try again
                </Button>
              </div>
            ) : batches.length === 0 ? (
              <div className="col-span-full flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-white px-6 py-14 text-center">
                <FaSeedling className="h-9 w-9 text-primary" />
                <h3 className="text-xl font-bold">No open harvest batches yet</h3>
                <p className="max-w-md text-sm text-muted-foreground">
                  Fresh harvests are listed by verified farmer groups throughout the season. Check
                  back soon, or browse all batches to see what is coming.
                </p>
                <Link href="/batches" className="mt-2">
                  <Button variant="outline">Browse Harvests</Button>
                </Link>
              </div>
            ) : (
              batches.map((batch, index) => (
                <BatchCard key={batch._id} batch={batch} index={index} />
              ))
            )}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <h2 className="text-3xl font-bold sm:text-4xl">How KrishiHaat Works</h2>
          <p className="mt-2 text-muted-foreground">
            From verified field listing to your kitchen table in four transparent steps.
          </p>
          <div className="mt-8 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, delay: index * 0.05, ease: [0.2, 0, 0, 1] }}
                  className="h-full"
                >
                  <div className="flex h-full flex-col rounded-lg border border-border/70 bg-white p-6 shadow-card">
                    <span className="flex h-11 w-11 items-center justify-center rounded-md bg-primary-container text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-lg font-bold">
                      {index + 1}. {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-border/60 bg-surface-low/60 py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <h2 className="text-3xl font-bold sm:text-4xl">Crops in Season</h2>
          <p className="mt-2 text-muted-foreground">
            Explore what Bangladeshi orchards, rivers, and fields are yielding this month.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_CARDS.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.name}
                  href={`/batches?category=${encodeURIComponent(category.name)}`}
                  className="group flex min-w-0 items-center gap-4 rounded-lg border border-border/70 bg-white p-4 shadow-card transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md ${category.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{category.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {category.blurb}
                    </span>
                  </span>
                  <FaArrowRight className="h-3.5 w-3.5 shrink-0 text-primary transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-10 rounded-xl bg-primary p-8 text-on-primary shadow-card sm:p-10 lg:grid-cols-[1fr_1.5fr] lg:p-12">
            <div>
              <h2 className="text-3xl font-bold leading-tight sm:text-4xl">
                Why Buy From Farmers
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-primary-container/85">
                Pre-ordering removes middlemen, reduces post-harvest spoilage, and puts more of
                every taka back into rural farming communities.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {WHY_POINTS.map((point) => {
                const Icon = point.icon;
                return (
                  <div key={point.title} className="flex gap-3">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                    <div>
                      <h3 className="text-base font-bold text-white">{point.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-primary-container/80">
                        {point.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
