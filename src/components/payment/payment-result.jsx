"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FaArrowLeft,
  FaArrowRotateRight,
  FaCartShopping,
  FaCircleCheck,
  FaCircleXmark,
  FaLock,
  FaReceipt,
  FaSpinner,
  FaTriangleExclamation,
} from "react-icons/fa6";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const PAGE_WRAP = "mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-12 sm:px-6 lg:py-16";
const CARD =
  "w-full max-w-xl rounded-lg border border-border/80 bg-white p-6 text-center shadow-card sm:p-8";

function IconBubble({ tone = "success", children }) {
  const tones = {
    success: "bg-primary-container text-primary",
    danger: "bg-[#FEE2E2] text-[#991B1B]",
    warning: "bg-accent-container text-on-accent-container",
    neutral: "bg-surface-low text-foreground",
  };
  return (
    <span
      className={cn(
        "mx-auto flex h-16 w-16 items-center justify-center rounded-full",
        tones[tone] || tones.neutral,
      )}
    >
      {children}
    </span>
  );
}

function DetailRow({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="min-w-0 break-words text-right font-semibold text-foreground">
        {children}
      </span>
    </div>
  );
}

function OrderSummary({ order, totalLabel = "Total Paid" }) {
  const qty = Number(order.quantityKg) || 0;
  const price = Number(order.pricePerKg) || 0;
  const delivery = Number(order.deliveryCharge) || 0;
  return (
    <div className="mt-6 rounded-md border border-border bg-surface-low px-4 text-left sm:px-5">
      <div className="divide-y divide-border/70">
        <DetailRow label="Transaction ID">
          <span className="font-mono text-xs tracking-tight sm:text-sm">{order.tranId}</span>
        </DetailRow>
        <DetailRow label="Harvest Batch">{order.batchTitle}</DetailRow>
        <DetailRow label="Quantity & Rate">
          <span className="tabular-nums">
            {formatNumber(qty)} kg × {formatTaka(price)}
          </span>
        </DetailRow>
        <DetailRow label="Delivery Charge">
          <span className="tabular-nums">{formatTaka(delivery)}</span>
        </DetailRow>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-border py-3.5">
        <span className="font-bold">{totalLabel}</span>
        <span className="font-display text-2xl font-bold tabular-nums text-primary">
          {formatTaka(order.totalAmount)}
        </span>
      </div>
    </div>
  );
}

function RefBox({ tranId, label = "Transaction Reference" }) {
  if (!tranId) return null;
  return (
    <div className="mt-6 rounded-md border border-border bg-surface-low px-4 py-3.5 text-left">
      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 break-all font-mono text-sm font-semibold text-foreground">{tranId}</p>
    </div>
  );
}

function ActionRow({ children }) {
  return <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row">{children}</div>;
}

function LinkButton({ href, variant = "default", children }) {
  return (
    <Link href={href} className={cn(buttonVariants({ variant, size: "lg" }), "flex-1")}>
      {children}
    </Link>
  );
}

function LoadingCard() {
  return (
    <div className={PAGE_WRAP}>
      <div className={CARD}>
        <Skeleton className="mx-auto h-16 w-16 rounded-full" />
        <Skeleton className="mx-auto mt-4 h-6 w-24 rounded-full" />
        <Skeleton className="mx-auto mt-4 h-9 w-3/4" />
        <Skeleton className="mx-auto mt-3 h-4 w-5/6" />
        <Skeleton className="mx-auto mt-2 h-4 w-2/3" />
        <Skeleton className="mt-6 h-56 w-full rounded-md" />
        <div className="mt-6 flex gap-3">
          <Skeleton className="h-12 flex-1 rounded-md" />
          <Skeleton className="h-12 flex-1 rounded-md" />
        </div>
      </div>
    </div>
  );
}

function PaymentSuccess() {
  const searchParams = useSearchParams();
  const tranId = (searchParams.get("tranId") || "").trim();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const isAuthenticated = Boolean(session?.user);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(tranId));
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!tranId || !isAuthenticated) return;
    let cancelled = false;
    apiFetch(`/api/orders/tran/${encodeURIComponent(tranId)}`)
      .then((data) => {
        if (cancelled) return;
        setOrder(data);
        setError("");
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Could not load this order");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [tranId, isAuthenticated, refreshKey]);

  function refresh() {
    setLoading(true);
    setError("");
    setRefreshKey((key) => key + 1);
  }

  if (!tranId) {
    return (
      <div className={PAGE_WRAP}>
        <div className={CARD}>
          <IconBubble tone="neutral">
            <FaReceipt className="h-7 w-7" />
          </IconBubble>
          <h1 className="mt-4 text-3xl font-bold leading-tight">No transaction reference</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            This page needs a transaction ID to show your pre-order confirmation. You can find
            your recent orders in My Orders.
          </p>
          <ActionRow>
            <LinkButton href="/dashboard/user/orders">Go to My Orders</LinkButton>
            <LinkButton href="/batches" variant="outline">
              Browse Harvests
            </LinkButton>
          </ActionRow>
        </div>
      </div>
    );
  }

  if (sessionPending || (isAuthenticated && loading)) return <LoadingCard />;

  if (!isAuthenticated) {
    const redirectPath = `/payment/success?tranId=${encodeURIComponent(tranId)}`;
    return (
      <div className={PAGE_WRAP}>
        <div className={CARD}>
          <IconBubble tone="neutral">
            <FaLock className="h-6 w-6" />
          </IconBubble>
          <h1 className="mt-4 text-3xl font-bold leading-tight">Sign in to view your order</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            Your payment status is safe. Sign in with the buyer account you used at checkout to
            see your pre-order confirmation.
          </p>
          <RefBox tranId={tranId} />
          <ActionRow>
            <LinkButton href={`/login?redirect=${encodeURIComponent(redirectPath)}`}>
              Sign In
            </LinkButton>
            <LinkButton href="/batches" variant="outline">
              Browse Harvests
            </LinkButton>
          </ActionRow>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className={PAGE_WRAP}>
        <div className={CARD}>
          <IconBubble tone="danger">
            <FaTriangleExclamation className="h-7 w-7" />
          </IconBubble>
          <h1 className="mt-4 text-3xl font-bold leading-tight">Could not load your order</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            {error || "We could not find this order for your account."}
          </p>
          <RefBox tranId={tranId} />
          <ActionRow>
            <Button type="button" size="lg" className="w-full flex-1" onClick={refresh}>
              <FaArrowRotateRight className="h-4 w-4" />
              Try Again
            </Button>
            <LinkButton href="/dashboard/user/orders" variant="outline">
              Go to My Orders
            </LinkButton>
          </ActionRow>
        </div>
      </div>
    );
  }

  if (order.paymentStatus === "refund_pending") {
    return (
      <div className={PAGE_WRAP}>
        <div className={CARD}>
          <IconBubble tone="warning">
            <FaTriangleExclamation className="h-7 w-7" />
          </IconBubble>
          <div className="mt-4">
            <StatusBadge
              status="refund_pending"
              label="Sold Out — Refund Pending"
              className="px-3 py-1 text-xs"
            />
          </div>
          <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
            Sold Out — Refund Pending
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            Your payment was received, but this harvest sold out before your order could be
            confirmed. We will refund the full amount to your original payment method.
          </p>
          <OrderSummary order={order} />
          <ActionRow>
            <LinkButton href="/batches">Browse Harvests</LinkButton>
            <LinkButton href={`/batches/${order.batchId}`} variant="outline">
              View Batch
            </LinkButton>
          </ActionRow>
        </div>
      </div>
    );
  }

  if (order.status === "failed" && order.paymentStatus === "unpaid") {
    return (
      <div className={PAGE_WRAP}>
        <div className={CARD}>
          <IconBubble tone="danger">
            <FaCircleXmark className="h-7 w-7" />
          </IconBubble>
          <div className="mt-4">
            <StatusBadge status="failed" className="px-3 py-1 text-xs" />
          </div>
          <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
            Payment Could Not Be Completed
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            Your payment was not completed and your pre-order was not confirmed.{" "}
            <span className="font-semibold text-foreground">Nothing was charged</span> to your
            account.
          </p>
          <RefBox tranId={order.tranId} label="Transaction Reference" />
          <ActionRow>
            <LinkButton href={`/batches/${order.batchId}`}>Back to Batch</LinkButton>
            <LinkButton href="/batches" variant="outline">
              Browse Harvests
            </LinkButton>
          </ActionRow>
        </div>
      </div>
    );
  }

  if (order.paymentStatus !== "paid") {
    return (
      <div className={PAGE_WRAP}>
        <div className={CARD}>
          <IconBubble tone="success">
            <FaSpinner className="h-7 w-7 animate-spin" />
          </IconBubble>
          <div className="mt-4">
            <StatusBadge status="pending" label="Awaiting Confirmation" className="px-3 py-1 text-xs" />
          </div>
          <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
            Confirming Your Payment
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            We are waiting for SSLCommerz to confirm this payment. This usually takes a few
            seconds — refresh to check the latest status.
          </p>
          <OrderSummary order={order} totalLabel="Order Total" />
          <ActionRow>
            <Button type="button" size="lg" className="w-full flex-1" onClick={refresh}>
              <FaArrowRotateRight className="h-4 w-4" />
              Refresh Status
            </Button>
            <LinkButton href="/dashboard/user/orders" variant="outline">
              Go to My Orders
            </LinkButton>
          </ActionRow>
        </div>
      </div>
    );
  }

  return (
    <div className={PAGE_WRAP}>
      <div className={CARD}>
        <IconBubble tone="success">
          <FaCircleCheck className="h-8 w-8" />
        </IconBubble>
        <div className="mt-4">
          <StatusBadge status="confirmed" className="px-3 py-1 text-xs">
            Confirmed
          </StatusBadge>
        </div>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
          Pre-order Confirmed
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          Your harvest share from{" "}
          <span className="font-semibold text-foreground">{order.farmName || "the farm"}</span> is
          reserved. Harvest is expected on {formatDate(order.harvestDate)} and delivered to{" "}
          {order.deliveryDistrict}.
        </p>
        <OrderSummary order={order} />
        <ActionRow>
          <LinkButton href="/dashboard/user/orders">Go to My Orders</LinkButton>
          <LinkButton href="/batches" variant="outline">
            Browse Harvests
          </LinkButton>
        </ActionRow>
      </div>
    </div>
  );
}

function PaymentFail() {
  const searchParams = useSearchParams();
  const tranId = (searchParams.get("tranId") || "").trim();
  const batchId = (searchParams.get("batchId") || "").trim();
  const reason = searchParams.get("reason") || "";
  const unconfirmed = reason === "unconfirmed";

  return (
    <div className={PAGE_WRAP}>
      <div className={CARD}>
        <IconBubble tone={unconfirmed ? "warning" : "danger"}>
          {unconfirmed ? (
            <FaTriangleExclamation className="h-7 w-7" />
          ) : (
            <FaCircleXmark className="h-7 w-7" />
          )}
        </IconBubble>
        <div className="mt-4">
          <StatusBadge
            status="failed"
            label={unconfirmed ? "Unconfirmed" : "Failed"}
            className="px-3 py-1 text-xs"
          />
        </div>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
          {unconfirmed ? "Payment Could Not Be Confirmed" : "Payment Could Not Be Completed"}
        </h1>
        {unconfirmed ? (
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            We could not confirm this payment with SSLCommerz, so your pre-order was not
            confirmed. If any amount was deducted, it will be refunded automatically — check My
            Orders for the latest status.
          </p>
        ) : (
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            Your card or mobile banking provider declined the transaction.{" "}
            <span className="font-semibold text-foreground">Nothing was charged</span> to your
            account, and your pre-order was not confirmed.
          </p>
        )}
        <RefBox tranId={tranId} label="Transaction Reference" />
        <ActionRow>
          {batchId ? (
            <LinkButton href={`/batches/${batchId}`}>
              <FaArrowLeft className="h-4 w-4" />
              Back to Batch
            </LinkButton>
          ) : (
            <LinkButton href="/batches">Browse Harvests</LinkButton>
          )}
          {unconfirmed ? (
            <LinkButton href="/dashboard/user/orders" variant="outline">
              Check My Orders
            </LinkButton>
          ) : batchId ? (
            <LinkButton href="/batches" variant="outline">
              Browse Harvests
            </LinkButton>
          ) : (
            <LinkButton href="/dashboard/user/orders" variant="outline">
              My Orders
            </LinkButton>
          )}
        </ActionRow>
      </div>
    </div>
  );
}

function PaymentCancel() {
  const searchParams = useSearchParams();
  const tranId = (searchParams.get("tranId") || "").trim();
  const batchId = (searchParams.get("batchId") || "").trim();

  return (
    <div className={PAGE_WRAP}>
      <div className={CARD}>
        <IconBubble tone="warning">
          <FaCartShopping className="h-7 w-7" />
        </IconBubble>
        <div className="mt-4">
          <StatusBadge status="cancelled" className="px-3 py-1 text-xs" />
        </div>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">Payment Cancelled</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          You left the secure checkout before completing payment.{" "}
          <span className="font-semibold text-foreground">Nothing was charged</span>, and no
          pre-order was placed.
        </p>
        <RefBox tranId={tranId} label="Transaction Reference" />
        <ActionRow>
          {batchId ? (
            <LinkButton href={`/batches/${batchId}`}>
              <FaArrowLeft className="h-4 w-4" />
              Back to Batch
            </LinkButton>
          ) : (
            <LinkButton href="/batches">Browse Harvests</LinkButton>
          )}
          {batchId ? (
            <LinkButton href="/batches" variant="outline">
              Browse Harvests
            </LinkButton>
          ) : (
            <LinkButton href="/dashboard/user/orders" variant="outline">
              My Orders
            </LinkButton>
          )}
        </ActionRow>
      </div>
    </div>
  );
}

export function PaymentResult({ kind }) {
  if (kind === "success") return <PaymentSuccess />;
  if (kind === "cancel") return <PaymentCancel />;
  return <PaymentFail />;
}

export function PaymentLoading() {
  return <LoadingCard />;
}
