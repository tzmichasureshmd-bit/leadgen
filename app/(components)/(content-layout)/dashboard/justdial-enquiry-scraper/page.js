"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { JUSTDIAL_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="JustDial Enquiry Scraper"
      apiEndpoint="/api/justdial_leads"
      folder="jdenquiry_data"
      csvHeaders={JUSTDIAL_HEADERS}
      fileName="justdial-enquiry-scraper"
      keywordPlaceholder="Eg. Schools, Hospitals, Hotels"
    />
  );
}
