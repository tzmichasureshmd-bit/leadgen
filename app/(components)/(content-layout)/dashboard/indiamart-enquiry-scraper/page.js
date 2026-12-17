"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { INDIAMART_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="IndiaMart Enquiry Scraper"
      apiEndpoint="/api/indiamart_leads"
      folder="imenquiry_data"
      csvHeaders={INDIAMART_HEADERS}
      fileName="indiamart-enquiry-scraper"
      keywordPlaceholder="Eg. Manufacturer, Exporter, Supplier"
    />
  );
}
