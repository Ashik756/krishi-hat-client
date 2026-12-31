import { Suspense } from "react";
import { PaymentLoading, PaymentResult } from "@/components/payment/payment-result";

export const metadata = {
  title: "Payment Cancelled — KrishiHaat",
  description: "Your KrishiHaat pre-order checkout was cancelled.",
};

export const instant = false;

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<PaymentLoading />}>
      <PaymentResult kind="cancel" />
    </Suspense>
  );
}
