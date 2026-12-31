import Link from "next/link";
import {
  FaCircleCheck,
  FaLock,
  FaScaleBalanced,
  FaShieldHalved,
  FaTruckFast,
} from "react-icons/fa6";

export const metadata = {
  title: "About — How KrishiHaat Works",
  description:
    "Learn how KrishiHaat connects Bangladeshi farmers directly with city kitchens through verified harvest batches, pre-orders in kg, and protected online payments.",
};

const ABOUT_HERO_IMAGE =
  "https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=1200&q=80";

const STATS = [
  { value: "180+", label: "Verified Farmer Cooperatives" },
  { value: "64", label: "Agricultural Districts" },
  { value: "48 hrs", label: "From Picking to Doorstep" },
  { value: "100%", label: "Refund Guarantee on Yield Shortfall" },
];

const STEPS = [
  {
    title: "Cooperative Lists Batch",
    description:
      "Admin-verified farmer groups publish their expected harvest date, total kg, minimum order, and farm-gate BDT price.",
    icon: FaShieldHalved,
    tone: "bg-primary-container text-primary",
  },
  {
    title: "Buyers Reserve in kg",
    description:
      "Households select their preferred kg quantity and see the exact product subtotal plus flat delivery charge upfront.",
    icon: FaScaleBalanced,
    tone: "bg-accent-container text-on-accent-container",
  },
  {
    title: "Protected Pre-payment",
    description:
      "Online payments are held safely until the cooperative dispatches your weighed, crate-packed share on harvest day.",
    icon: FaLock,
    tone: "bg-primary-container text-primary",
  },
  {
    title: "Harvested & Delivered",
    description:
      "Operators mark batches Dispatched and Delivered with full status tracking in your Buyer Dashboard.",
    icon: FaTruckFast,
    tone: "bg-accent-container text-on-accent-container",
  },
];

const AUDIENCE_CARDS = [
  {
    chip: "For City Buyers",
    chipTone: "bg-primary-container text-on-primary-container",
    title: "Peak-season produce with full origin transparency",
    points: [
      "Know the exact district, harvest date, and farmer group before you buy.",
      "Zero chemical ripening or weeks-old warehouse storage.",
      "Full refund protection if a batch cancels or falls short of yield.",
    ],
    cta: { label: "Browse Harvests", href: "/batches", variant: "default" },
  },
  {
    chip: "For Farmer Operators",
    chipTone: "bg-accent-container text-on-accent-container",
    title: "Confirmed buyers before you pick a single crate",
    points: [
      "Set your own farm-gate price per kg for every harvest batch.",
      "Eliminate distressed wholesale selling and post-harvest waste.",
      "Manage dispatch, buyers, and payouts from one Operator Dashboard.",
    ],
    cta: { label: "Register as Operator", href: "/register", variant: "outline" },
  },
];

const FAQS = [
  {
    question: "What happens if weather affects a harvest batch?",
    answer:
      "If an operator cannot fulfil a batch due to weather or under-yield, the batch is cancelled and your full payment is marked Refund Pending and returned automatically.",
  },
  {
    question: "Why do batches have a minimum order in kg?",
    answer:
      "Minimum weights (typically 2–5 kg) allow farmers to pack produce in sturdy, ventilated crates directly at the orchard without repacking damage.",
  },
  {
    question: "How are farmer groups verified?",
    answer:
      "Every Operator account starts in verification review. Our admin team confirms cooperative registration, orchard location, and phone records before any batch goes public.",
  },
  {
    question: "How do I know my payment is safe?",
    answer:
      "Pre-orders are paid through SSLCommerz’s encrypted checkout in BDT. Stock is confirmed only after the payment is validated, and every successful payment has a receipt in your dashboard.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:py-16">
        <div>
          <span className="inline-flex items-center rounded-full bg-primary-container px-3 py-1 text-xs font-bold text-on-primary-container">
            Our Mission
          </span>
          <h1 className="mt-4 text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
            Connecting Bangladeshi Farmers Directly With City Kitchens
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            In traditional supply chains, seasonal produce passes through four or five
            intermediaries before reaching Dhaka or Chattogram—hurting farmer margins and
            freshness. KrishiHaat lets verified farmer cooperatives sell upcoming harvests
            directly by the kilogram before a single fruit is picked.
          </p>
        </div>
        <div className="overflow-hidden rounded-2xl bg-surface-low shadow-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ABOUT_HERO_IMAGE}
            alt="Bangladeshi farmers harvesting fresh produce in the field"
            className="aspect-[4/3] h-full w-full object-cover"
          />
        </div>
      </section>

      <section className="bg-primary text-on-primary">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:py-12">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <p className="font-display text-3xl font-bold leading-none text-accent sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-2 text-xs leading-5 text-primary-container/85 sm:text-sm">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            How Harvest Pre-ordering Works
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Every batch follows a clear, auditable timeline from orchard listing to home delivery.
          </p>

          <div className="mt-8 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.title}
                  className="flex h-full flex-col rounded-lg border border-border/70 bg-white p-6 shadow-card"
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md ${step.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold leading-snug">
                    {index + 1}. {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-border/60 bg-surface-low/60 py-16">
        <div className="mx-auto grid w-full max-w-7xl items-stretch gap-6 px-4 sm:px-6 lg:grid-cols-2">
          {AUDIENCE_CARDS.map((card) => (
            <article
              key={card.chip}
              className="flex h-full flex-col rounded-xl border border-border/70 bg-white p-7 shadow-card sm:p-9"
            >
              <span
                className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-bold ${card.chipTone}`}
              >
                {card.chip}
              </span>
              <h2 className="mt-4 max-w-md text-2xl font-bold leading-tight sm:text-3xl">
                {card.title}
              </h2>
              <ul className="mt-6 space-y-3.5">
                {card.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm leading-6">
                    <FaCircleCheck className="mt-1 h-4 w-4 shrink-0 text-primary" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 pt-0">
                <Link
                  href={card.cta.href}
                  className={
                    card.cta.variant === "default"
                      ? "inline-flex h-11 w-full items-center justify-center rounded-md bg-primary px-6 text-sm font-bold text-on-primary transition-colors hover:bg-primary/90 sm:w-auto"
                      : "inline-flex h-11 w-full items-center justify-center rounded-md border border-primary bg-transparent px-6 text-sm font-bold text-primary transition-colors hover:bg-primary-container sm:w-auto"
                  }
                >
                  {card.cta.label}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <div className="mx-auto mt-8 max-w-3xl space-y-4">
            {FAQS.map((faq) => (
              <article
                key={faq.question}
                className="rounded-lg border border-border/70 bg-white p-5 shadow-[0_4px_14px_-8px_rgba(30,35,32,0.12)] sm:p-6"
              >
                <h3 className="text-base font-bold leading-snug">{faq.question}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{faq.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
