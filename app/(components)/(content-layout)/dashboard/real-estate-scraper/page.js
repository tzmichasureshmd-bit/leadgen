"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="Real Estate Scraper"
      apiEndpoint="/api/real_estate"
      folder="realestate_data"
      csvHeaders={GENERIC_HEADERS}
      fileName="real-estate-scraper"
      keywordPlaceholder="Eg. 2BHK Flat, Commercial Property, Villa"
    />
  );
}
