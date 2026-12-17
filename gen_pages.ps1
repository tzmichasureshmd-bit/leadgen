$base = "c:\Users\danie\Desktop\LEADGEN\app\(components)\(content-layout)\dashboard"

$pages = @(
  @("search-engine-scraper","Search Engine Scraper","/api/google_search_scraper","search_data","false"),
  @("email-scraper","Email Scraper","/api/email_scraper","email_data","false"),
  @("phone-no-scraper","Phone No. Scraper","/api/phone_scraper","phone_data","false"),
  @("justdial-scraper","JustDial Scraper","/api/justdial_scraper","justdial_data","true"),
  @("indiamart-scraper","IndiaMart Scraper","/api/india_mart_leads","indiamart_data","true"),
  @("exportersindia-scraper","ExportersIndia Scraper","/api/exportersindia_scraper","exportersindia_data","false"),
  @("tradeindia-scraper","TradeIndia Scraper","/api/trade_india","tradeindia_data","false"),
  @("sulekha-scraper","Sulekha Scraper","/api/sulekha_scraper","sulekha_data","false"),
  @("business-directory-scraper","Business Directory Scraper","/api/business_directory_scraper","directory_data","false"),
  @("global-directory-scraper","Global Directory Scraper","/api/global_dir_scraper","global_data","false"),
  @("linkedin-company-directory","LinkedIn Company Directory","/api/linkedin_detail_scraper","linkedin_data","false"),
  @("facebook-ad-library-scraper","Facebook Ad Library Scraper","/api/facebook_ad_library","facebook_data","false"),
  @("social-media-scraper","Social Media Scraper","/api/insta_gram","social_data","false"),
  @("mlmdiary-scraper","MLM Diary Scraper","/api/mlm_diary_scraper","mlm_data","false"),
  @("ecommerce-scraper","eCommerce Scraper","/api/flipkart_scraper","ecommerce_data","false"),
  @("job-portal-scraper","Job Portal Scraper","/api/job_portal_scraper","job_data","false"),
  @("real-estate-scraper","Real Estate Scraper","/api/real_estate","realestate_data","false"),
  @("gst-no-scraper","GST No. Scraper","/api/gst_detail_scraper","gst_data","false"),
  @("msme-company","MSME Company","/api/apeda_api","msme_data","false"),
  @("nse-bse-company","NSE/BSE Company","/api/nse_bse_api","nse_data","false"),
  @("pvt-ltd-scraper","Pvt. Ltd. Scraper","/api/google_search_api","pvtltd_data","false"),
  @("dun-and-bradstreet","Dun and Bradstreet","/api/google_search_api","dnb_data","false"),
  @("company-contact-scraper","Company Contact Scraper","/api/bulk_contact_scraper","company_data","false"),
  @("website-data-scraper","Website Data Scraper","/api/website_data_scraper","website_data","false"),
  @("live-website-scraping","Live Website Scraping","/api/google_off_scraper","live_data","false"),
  @("live-website-data","Live Website Data","/api/data_api","livedata_data","false"),
  @("live-website-checker","Live Website Checker","/api/check_website","checker_data","false"),
  @("image-data-scraper","Image Data Scraper","/api/google_search_api","image_data","false"),
  @("document-data-scraper","Document Data Scraper","/api/process_pdf","doc_data","false"),
  @("whatsapp-number-scraper","WhatsApp Number Scraper","/api/check_whatsapp","whatsapp_data","false"),
  @("whatsapp-group-scraper","WhatsApp Group Scraper","/api/whatsapp_group_scraper","wagroup_data","false"),
  @("email-verifier","Email Verifier","/api/validate_email","emailverify_data","false"),
  @("phone-verifier","Phone Verifier","/api/validate_phone","phoneverify_data","false"),
  @("whatsapp-verifier","WhatsApp Verifier","/api/check_whatsapp","waverify_data","false"),
  @("verified-domains","Verified Domains","/api/check_website","domains_data","false"),
  @("whois-domains","WHOIS Domains","/api/get_domain","whois_data","false"),
  @("google-ad-leads","Google Ad Leads","/api/ad_leads","googlead_data","false"),
  @("meta-ad-leads","Meta Ad Leads","/api/facebook_detail_scraper","metaad_data","false"),
  @("indiamart-enquiry-scraper","IndiaMart Enquiry Scraper","/api/indiamart_leads","imenquiry_data","false"),
  @("justdial-enquiry-scraper","JustDial Enquiry Scraper","/api/justdial_leads","jdenquiry_data","false"),
  @("custom-leads","Custom Leads","/api/save_client_leads","custom_data","false"),
  @("followup-history","Follow-up History","/api/logs","followup_data","false")
)

foreach ($p in $pages) {
  $slug = $p[0]; $title = $p[1]; $api = $p[2]; $folder = $p[3]; $urlMode = $p[4]
  $dir = "$base\$slug"
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
  $file = "$dir\page.js"
  $c = '"use client";' + "`n"
  $c += 'import GenericScraperPage from "../../../../../shared/components/ui/GenericScraperPage";' + "`n"
  $c += 'import { GENERIC_HEADERS } from "../../../../../shared/data/csvHeaders";' + "`n"
  $c += 'export default function Page() {' + "`n"
  $c += '  return (' + "`n"
  $c += '    <GenericScraperPage' + "`n"
  $c += '      title="' + $title + '"' + "`n"
  $c += '      apiEndpoint="' + $api + '"' + "`n"
  $c += '      folder="' + $folder + '"' + "`n"
  $c += '      csvHeaders={GENERIC_HEADERS}' + "`n"
  $c += '      fileName="' + $slug + '"' + "`n"
  $c += '      showUrlMode={' + $urlMode + '}' + "`n"
  $c += '    />' + "`n"
  $c += '  );' + "`n"
  $c += '}' + "`n"
  Set-Content -Path $file -Value $c -Encoding UTF8
  Write-Host "OK: $slug"
}
Write-Host "DONE"
