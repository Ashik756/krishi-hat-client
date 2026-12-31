import { HarvestAssistant } from "@/components/ai/harvest-assistant";

export const metadata = {
  title: "Harvest Assistant — KrishiHaat",
  description:
    "Ask KrishiHaat's Gemini-powered Harvest Assistant about open harvest batches, seasonal produce, prices, districts, and storage tips.",
};

export default function AiAssistantPage() {
  return <HarvestAssistant />;
}
