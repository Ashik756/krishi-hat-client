import { PagePlaceholder } from "@/components/page-placeholder";

export default async function BatchOrdersPage({ params }) {
  const { id } = await params;
  return <PagePlaceholder title="Batch Orders" note={`Buyer list for batch ${id} will be added in Step 6.`} />;
}
