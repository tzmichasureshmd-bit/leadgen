"use client";
export const dynamic = "force-dynamic";
import GenericScraperPage from "@/shared/components/ui/GenericScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return <GenericScraperPage title="Email Scraper" apiEndpoint="/api/email_scraper" folder="email_data" csvHeaders={GENERIC_HEADERS} fileName="email-scraper" showUrlMode={false} />;
}
