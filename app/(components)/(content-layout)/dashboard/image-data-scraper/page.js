"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="Image Data Scraper"
      apiEndpoint="/api/google_search_api"
      folder="image_data"
      csvHeaders={GENERIC_HEADERS}
      fileName="image-data-scraper"
      keywordPlaceholder="Eg. Product Images, Logo Design, Infographics"
    />
  );
}
