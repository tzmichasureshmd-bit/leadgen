"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="Global Directory Scraper"
      apiEndpoint="/api/global_dir_scraper"
      folder="global_data"
      csvHeaders={GENERIC_HEADERS}
      fileName="global-directory-scraper"
      keywordPlaceholder="Eg. Doctors, Lawyers, Consultants"
    />
  );
}
