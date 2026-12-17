"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="Live Website Data"
      apiEndpoint="/api/data_api"
      folder="livedata_data"
      csvHeaders={GENERIC_HEADERS}
      fileName="live-website-data"
      showUrlMode
      keywordPlaceholder="Eg. https://example.com/api/data"
    />
  );
}
