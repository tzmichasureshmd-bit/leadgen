"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="MLM Diary Scraper"
      apiEndpoint="/api/mlm_diary_scraper"
      detailApi="/api/mlm_diary_detail_scraper"
      folder="mlm_data"
      csvHeaders={GENERIC_HEADERS}
      fileName="mlmdiary-scraper"
      keywordPlaceholder="Eg. Network Marketing, MLM Companies, Direct Selling"
    />
  );
}
