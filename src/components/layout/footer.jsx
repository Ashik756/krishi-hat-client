import Link from "next/link";
import { Suspense } from "react";
import { FaXTwitter, FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa6";
import { Logo } from "@/components/logo";
import { Year } from "@/components/year";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "AI Assistant", href: "/ai-assistant" },
  { label: "About", href: "/about" },
];

const CATEGORIES = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"];

export default function Footer() {
  return (
    <footer className="border-t border-border/70 bg-background">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-6 text-muted-foreground">
            Fresh, traceable harvests straight from verified Bangladeshi farmer groups to your home.
          </p>
          <div className="flex items-center gap-2.5 text-muted-foreground">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-foreground/80 transition-colors hover:border-primary hover:text-primary"
            >
              <FaXTwitter className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-foreground/80 transition-colors hover:border-primary hover:text-primary"
            >
              <FaFacebookF className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-foreground/80 transition-colors hover:border-primary hover:text-primary"
            >
              <FaInstagram className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-foreground/80 transition-colors hover:border-primary hover:text-primary"
            >
              <FaYoutube className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-base font-bold">Quick Links</h4>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-primary">{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-base font-bold">Crop Categories</h4>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {CATEGORIES.map((category) => (
              <li key={category}>
                <Link
                  href={`/batches?category=${encodeURIComponent(category)}`}
                  className="hover:text-primary"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-base font-bold">Contact</h4>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>hello@krishihaat.bd</li>
            <li>+880 1711-004820</li>
            <li>House 24, Road 11, Banani, Dhaka 1213</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>© <Suspense fallback="2026"><Year /></Suspense> KrishiHaat. All rights reserved.</p>
          <p>Secure payments via SSLCommerz · Verified farmer groups only.</p>
        </div>
      </div>
    </footer>
  );
}
