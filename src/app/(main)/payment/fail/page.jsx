import { Suspense } from "react";
import { PaymentLoading, PaymentResult } from "@/components/payment/payment-result";

export const metadata = {
  title: "Payment Failed — KrishiHaat",
  description: "Your KrishiHaat pre-order payment could not be completed.",
};

export const instant = false;

export default function PaymentFailPage() {
  return (
    <Suspense fallback={<PaymentLoading />}>
      <PaymentResult kind="fail" />
    </Suspense>
  );
}
