"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { SOCIAL_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="Social Media Scraper"
      apiEndpoint="/api/insta_gram"
      folder="social_data"
      csvHeaders={SOCIAL_HEADERS}
      fileName="social-media-scraper"
      keywordPlaceholder="Eg. Fashion Brands, Food Bloggers, Travel"
    />
  );
}
