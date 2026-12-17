"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="Dun & Bradstreet"
      apiEndpoint="/api/google_off_scraper"
      folder="dnb_data"
      csvHeaders={GENERIC_HEADERS}
      fileName="dun-and-bradstreet"
      keywordPlaceholder="Eg. Manufacturing Companies USA, IT Companies UK"
    />
  );
}
