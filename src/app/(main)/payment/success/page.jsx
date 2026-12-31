import { Suspense } from "react";
import { PaymentLoading, PaymentResult } from "@/components/payment/payment-result";

export const metadata = {
  title: "Payment Confirmation — KrishiHaat",
  description: "Your KrishiHaat pre-order payment confirmation.",
};

export const instant = false;

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentLoading />}>
      <PaymentResult kind="success" />
    </Suspense>
  );
}
