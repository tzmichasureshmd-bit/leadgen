"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="Pvt. Ltd. Scraper"
      apiEndpoint="/api/google_search_api"
      folder="pvtltd_data"
      csvHeaders={GENERIC_HEADERS}
      fileName="pvt-ltd-scraper"
      keywordPlaceholder="Eg. IT Companies Pvt Ltd Delhi, Pharma Companies Mumbai"
    />
  );
}
