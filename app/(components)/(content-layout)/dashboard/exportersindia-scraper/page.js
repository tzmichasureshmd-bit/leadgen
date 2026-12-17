"use client";
export const dynamic = "force-dynamic";
import GenericScraperPage from "@/shared/components/ui/GenericScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return <GenericScraperPage title="ExportersIndia Scraper" apiEndpoint="/api/exportersindia_scraper" folder="exportersindia_data" csvHeaders={GENERIC_HEADERS} fileName="exportersindia-scraper" showUrlMode={false} />;
}
