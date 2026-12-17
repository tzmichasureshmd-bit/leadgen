"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { WHATSAPP_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="WhatsApp Number Scraper"
      apiEndpoint="/api/phone_scraper"
      folder="whatsapp_data"
      csvHeaders={WHATSAPP_HEADERS}
      fileName="whatsapp-number-scraper"
      keywordPlaceholder="Eg. Business Owners, Doctors, Lawyers"
    />
  );
}
