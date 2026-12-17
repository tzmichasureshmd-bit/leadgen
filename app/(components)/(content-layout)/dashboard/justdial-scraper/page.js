"use client";
export const dynamic = "force-dynamic";
import GenericScraperPage from "@/shared/components/ui/GenericScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return <GenericScraperPage title="JustDial Scraper" apiEndpoint="/api/justdial_scraper" folder="justdial_data" csvHeaders={GENERIC_HEADERS} fileName="justdial-scraper" showUrlMode={true} />;
}
