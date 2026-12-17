"use client";
export const dynamic = "force-dynamic";
import GenericScraperPage from "@/shared/components/ui/GenericScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return <GenericScraperPage title="Search Engine Scraper" apiEndpoint="/api/google_search_scraper" folder="search_data" csvHeaders={GENERIC_HEADERS} fileName="search-engine-scraper" showUrlMode={false} />;
}
