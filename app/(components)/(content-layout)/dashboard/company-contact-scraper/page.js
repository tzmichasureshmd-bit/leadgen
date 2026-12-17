"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="Company Contact Scraper"
      apiEndpoint="/api/bulk_contact_scraper"
      folder="company_data"
      csvHeaders={GENERIC_HEADERS}
      fileName="company-contact-scraper"
      keywordPlaceholder="Eg. IT Companies, Hospitals, Schools"
    />
  );
}
