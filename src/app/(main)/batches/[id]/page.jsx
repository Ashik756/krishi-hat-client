import { PagePlaceholder } from "@/components/page-placeholder";

export const instant = false;

export default async function BatchDetailsPage({ params }) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <PagePlaceholder
        title="Batch Details"
        note={`Details for batch ${id} will be added in Step 7.`}
      />
    </div>
  );
}
