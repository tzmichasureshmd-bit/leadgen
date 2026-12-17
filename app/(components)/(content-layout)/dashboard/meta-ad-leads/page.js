"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="Meta Ad Leads"
      apiEndpoint="/api/facebook_detail_scraper"
      folder="metaad_data"
      csvHeaders={GENERIC_HEADERS}
      fileName="meta-ad-leads"
      keywordPlaceholder="Eg. Real Estate, Education, Finance"
    />
  );
}
