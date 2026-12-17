"use client";
export const dynamic = "force-dynamic";
import GenericScraperPage from "@/shared/components/ui/GenericScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return <GenericScraperPage title="IndiaMart Scraper" apiEndpoint="/api/india_mart_leads" folder="indiamart_data" csvHeaders={GENERIC_HEADERS} fileName="indiamart-scraper" showUrlMode={true} />;
}
