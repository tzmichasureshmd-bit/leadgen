"use client";
export const dynamic = "force-dynamic";
import GenericScraperPage from "@/shared/components/ui/GenericScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return <GenericScraperPage title="Phone No. Scraper" apiEndpoint="/api/phone_scraper" folder="phone_data" csvHeaders={GENERIC_HEADERS} fileName="phone-no-scraper" showUrlMode={false} />;
}
