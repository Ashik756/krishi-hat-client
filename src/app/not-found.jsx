import { Suspense } from "react";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import NotFoundContent from "@/components/not-found-content";

export const metadata = {
  title: "404 — This Field Has Not Been Planted Yet | KrishiHaat",
  description: "The page you are looking for could not be found on KrishiHaat.",
};

export default function RootNotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-16 border-b border-border/70 bg-background" />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">
        <NotFoundContent />
      </main>
      <Footer />
    </div>
  );
}
