"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="MSME Company"
      apiEndpoint="/api/apeda_api"
      folder="msme_data"
      csvHeaders={GENERIC_HEADERS}
      fileName="msme-company"
      keywordPlaceholder="Eg. Food Processing, Textile, Handicraft"
    />
  );
}
