import { BatchDetails } from "@/components/batches/batch-details";

export const instant = false;

export default async function BatchDetailsPage({ params }) {
  const { id } = await params;
  return <BatchDetails id={id} />;
}
