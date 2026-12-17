"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="Live Website Scraping"
      apiEndpoint="/api/google_off_scraper"
      folder="live_data"
      csvHeaders={GENERIC_HEADERS}
      fileName="live-website-scraping"
      keywordPlaceholder="Eg. Schools in Delhi, Hospitals Mumbai"
    />
  );
}
