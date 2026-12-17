# 🚀 Tzmicha LeadGen — Full Rebuild Plan v2.0
> **Target:** Complete rebuild from compiled source. New tech, new features, full advance rewrite.
> **Deadline:** 7 Hours | **Version:** 2.0.0 | **Stack:** Next.js 14 App Router + Tailwind + MUI DataGrid + React Context

---

## 📁 New Project Structure

```
LEADGEN/
├── app/
│   ├── layout.js                          ← Root layout (fonts, providers, toastify)
│   ├── page.js                            ← Login page (redesigned)
│   ├── not-found.js                       ← 404 page
│   ├── (components)/
│   │   ├── layout.js                      ← Auth guard layout
│   │   └── (content-layout)/
│   │       ├── layout.js                  ← Sidebar + Header layout
│   │       └── dashboard/
│   │           ├── home/page.js           ✅ Dashboard home
│   │           ├── google-map-scraper/    ✅ Google Maps
│   │           ├── search-engine-scraper/ ✅ Search engine
│   │           ├── email-scraper/         ✅ Email scraper
│   │           ├── phone-no-scraper/      ✅ Phone scraper
│   │           ├── justdial-scraper/      ✅ JustDial
│   │           ├── justdial-enquiry-scraper/ ✅
│   │           ├── indiamart-scraper/     ✅ IndiaMart
│   │           ├── indiamart-enquiry-scraper/ ✅
│   │           ├── exportersindia-scraper/ ✅
│   │           ├── tradeindia-scraper/    ✅
│   │           ├── sulekha-scraper/       ✅
│   │           ├── mlmdiary-scraper/      ✅
│   │           ├── business-directory-scraper/ ✅
│   │           ├── global-directory-scraper/   ✅
│   │           ├── linkedin-company-directory/ ✅
│   │           ├── facebook-ad-library-scraper/ ✅
│   │           ├── social-media-scraper/  ✅
│   │           ├── ecommerce-scraper/     ✅
│   │           ├── job-portal-scraper/    ✅
│   │           ├── real-estate-scraper/   ✅
│   │           ├── gst-no-scraper/        ✅
│   │           ├── msme-company/          ✅
│   │           ├── nse-bse-company/       ✅
│   │           ├── pvt-ltd-scraper/       ✅
│   │           ├── dun-and-bradstreet/    ✅
│   │           ├── company-contact-scraper/ ✅
│   │           ├── website-data-scraper/  ✅
│   │           ├── live-website-scraping/ ✅
│   │           ├── live-website-data/     ✅
│   │           ├── live-website-checker/  ✅
│   │           ├── image-data-scraper/    ✅
│   │           ├── document-data-scraper/ ✅
│   │           ├── whatsapp-number-scraper/ ✅
│   │           ├── whatsapp-group-scraper/  ✅
│   │           ├── whatsapp-verifier/     ✅
│   │           ├── email-verifier/        ✅
│   │           ├── phone-verifier/        ✅
│   │           ├── verified-domains/      ✅
│   │           ├── whois-domains/         ✅
│   │           ├── google-ad-leads/       ✅
│   │           ├── meta-ad-leads/         ✅
│   │           ├── custom-leads/          ✅
│   │           ├── followup-history/      ✅
│   │           ├── profile/               ✅
│   │           ├── page-restricted/       ✅
│   │           └── coming-soon/           ✅
│   └── api/                               ← All 90+ API routes (unchanged)
│
├── shared/
│   ├── context/
│   │   └── AppContext.js                  ← Global state (auth, scraping, UI)
│   ├── components/
│   │   ├── ui/
│   │   │   ├── StatsCard.jsx              ← Reusable stat card
│   │   │   ├── QueryBox.jsx               ← Query builder box
│   │   │   ├── DataTable.jsx              ← MUI DataGrid wrapper
│   │   │   ├── PageHeader.jsx             ← Breadcrumb header
│   │   │   ├── ToolHeader.jsx             ← Tool box header w/ YouTube + History
│   │   │   ├── ActionButtons.jsx          ← Phone/WA/SMS/Email action buttons
│   │   │   ├── SnackBar.jsx               ← Toast notification
│   │   │   ├── AdBanner.jsx               ← Ad banner component
│   │   │   └── Tooltip.jsx                ← Custom tooltip
│   │   ├── modals/
│   │   │   ├── SuccessModal.jsx           ← Success popup
│   │   │   ├── DownloadModal.jsx          ← Download CSV modal
│   │   │   ├── PhoneModal.jsx             ← Phone call modal
│   │   │   ├── WhatsAppModal.jsx          ← WhatsApp modal
│   │   │   ├── SMSModal.jsx               ← SMS modal
│   │   │   ├── EmailModal.jsx             ← Email send modal
│   │   │   ├── FollowUpModal.jsx          ← Follow-up notes modal
│   │   │   ├── AssignLeadsModal.jsx       ← Assign leads modal
│   │   │   ├── HistoryModal.jsx           ← Search history modal
│   │   │   ├── LimitErrorModal.jsx        ← Plan limit error
│   │   │   └── VersionModal.jsx           ← Version update popup
│   │   └── layout/
│   │       ├── Sidebar.jsx                ← Full sidebar navigation
│   │       ├── Header.jsx                 ← Top header bar
│   │       ├── IndiaStateCityComp.jsx     ← State/City selector
│   │       └── AiCityBtn.jsx              ← AI city suggestion button
│   ├── hooks/
│   │   └── useScraper.js                  ← Common scraper logic hook
│   ├── lib/
│   │   ├── axios.js                       ← Axios instance
│   │   ├── csvExport.js                   ← CSV export utilities
│   │   └── constants.js                   ← App-wide constants
│   └── data/
│       ├── csvHeaders.js                  ← All CSV column definitions
│       ├── menuItems.js                   ← Sidebar menu config
│       └── ytLinks.js                     ← YouTube tutorial links
```

---

## 🆕 New Features & Upgrades (v2.0)

### Tech Upgrades
| Old | New |
|-----|-----|
| Scattered inline state | Centralized `AppContext` with `useReducer` |
| Repeated component code | Shared `StatsCard`, `QueryBox`, `DataTable` components |
| No TypeScript hints | JSDoc typed props on all components |
| Basic error handling | Axios interceptors + retry logic |
| No loading skeletons | Skeleton loaders on all data tables |
| Manual CSV download | Unified `csvExport.js` utility |

### New UI Features
- 🌙 Dark mode toggle (persisted in localStorage)
- 📊 Real-time progress bar during scraping
- 🔍 Global search across all scraped data
- 📌 Pin/favorite tools to dashboard
- 🔔 Browser notifications when scraping completes
- 📱 Fully responsive mobile layout
- ⌨️ Keyboard shortcuts (Ctrl+S = Stop, Ctrl+Enter = Start)
- 🎨 Gradient stat cards with animated counters
- 📋 Copy to clipboard on any cell
- 🔄 Auto-retry on network failure

### New Scraper Features
- ✅ Bulk query import via CSV upload
- ✅ Export to Google Sheets (Drive API)
- ✅ Duplicate removal with smart merge
- ✅ WhatsApp bulk finder with API fallback
- ✅ Deep extractor toggle per scraper
- ✅ Long performance mode (auto browser refresh)
- ✅ Search history with re-download
- ✅ Follow-up notes & reminders
- ✅ Lead assignment to team members
- ✅ Email campaign integration (SMTP/SendGrid)

---

## 🏗️ Build Order (7-Hour Sprint)

### Hour 1 — Foundation
- [x] Directory structure created
- [ ] `shared/context/AppContext.js` — Full global state
- [ ] `shared/lib/axios.js` — Axios instance
- [ ] `shared/lib/constants.js` — Constants
- [ ] `shared/data/csvHeaders.js` — All CSV headers
- [ ] `shared/data/menuItems.js` — Sidebar menu
- [ ] `app/layout.js` — Root layout
- [ ] `app/page.js` — Login page (redesigned)

### Hour 2 — Shared Components
- [ ] `shared/components/ui/StatsCard.jsx`
- [ ] `shared/components/ui/QueryBox.jsx`
- [ ] `shared/components/ui/DataTable.jsx`
- [ ] `shared/components/ui/PageHeader.jsx`
- [ ] `shared/components/ui/ToolHeader.jsx`
- [ ] `shared/components/ui/ActionButtons.jsx`
- [ ] `shared/components/ui/SnackBar.jsx`
- [ ] `shared/components/layout/Sidebar.jsx`
- [ ] `shared/components/layout/Header.jsx`
- [ ] `shared/components/layout/IndiaStateCityComp.jsx`
- [ ] All modals (11 files)

### Hour 3 — Layouts + Home
- [ ] `app/(components)/layout.js` — Auth guard
- [ ] `app/(components)/(content-layout)/layout.js` — Dashboard shell
- [ ] `app/(components)/(content-layout)/dashboard/home/page.js`

### Hour 4 — Core Scrapers (Batch 1)
- [ ] Google Map Scraper
- [ ] Search Engine Scraper
- [ ] Email Scraper
- [ ] Phone No. Scraper
- [ ] Company Contact Scraper

### Hour 5 — Directory Scrapers (Batch 2)
- [ ] JustDial Scraper + Enquiry
- [ ] IndiaMart Scraper + Enquiry
- [ ] ExportersIndia Scraper
- [ ] TradeIndia Scraper
- [ ] Sulekha Scraper
- [ ] Business Directory Scraper
- [ ] Global Directory Scraper

### Hour 6 — Verifiers + Company Data + Social
- [ ] Email Verifier
- [ ] Phone Verifier
- [ ] WhatsApp Verifier + Number + Group
- [ ] Live Website Checker + Data + Scraping
- [ ] GST Scraper, MSME, NSE/BSE, Pvt Ltd, D&B
- [ ] Facebook Ad Library, Social Media, LinkedIn
- [ ] eCommerce Scraper, Job Portal, Real Estate

### Hour 7 — CRM + Misc + Final Polish
- [ ] Google Ad Leads, Meta Ad Leads
- [ ] Custom Leads, Follow-up History
- [ ] Image/Document/Website Data Scrapers
- [ ] Verified Domains, WHOIS Domains
- [ ] MLM Diary, Profile, Page Restricted, Coming Soon
- [ ] Final build test + `npm run build`

---

## 🎨 Design System

### Colors
```css
--primary: #6366f1      /* Indigo */
--secondary: #8b5cf6    /* Purple */
--success: #10b981      /* Emerald */
--danger: #ef4444       /* Red */
--warning: #f59e0b      /* Amber */
--dark-bg: #0f172a      /* Slate 900 */
```

### Component Patterns
- All scraper pages follow: `StatsCards → AdBanner → ToolBox → DataTable`
- All tool boxes follow: `ToolHeader → FormInputs → QueryBox → ActionButtons`
- All data tables follow: `Header(title+actions) → MUI DataGrid → Download buttons`

---

## 📝 API Routes (Preserved — No Changes)
All 90+ API routes under `app/api/` remain exactly as compiled.
Only the frontend `app/` source is being rebuilt.

---

## ✅ Completion Checklist
- [ ] All 46 dashboard pages built
- [ ] All shared components built
- [ ] Context/state management complete
- [ ] Login/auth flow working
- [ ] Dark mode working
- [ ] CSV export working on all pages
- [ ] WhatsApp finder working
- [ ] Follow-up system working
- [ ] Build passes (`npm run build`)
- [ ] App runs (`npm start`)

---

*Built by Amazon Q — Tzmicha IT Solutions LeadGen v2.0*
