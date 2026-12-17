"use client";
export const dynamic = "force-dynamic";
import FullScraperPage from "@/shared/components/ui/FullScraperPage";
import { GENERIC_HEADERS } from "@/shared/data/csvHeaders";
export default function Page() {
  return (
    <FullScraperPage
      title="Job Portal Scraper"
      apiEndpoint="/api/job_portal_scraper"
      folder="job_data"
      csvHeaders={GENERIC_HEADERS}
      fileName="job-portal-scraper"
      keywordPlaceholder="Eg. Software Engineer, Sales Manager, HR"
    />
  );
}
