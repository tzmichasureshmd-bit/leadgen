"use client";
import Link from "next/link";
import { SE } from "@/shared/context/AppContext";

export function PageHeader({ currentpage, activepage, mainpage, img }) {
  return (
    <div className="block justify-between page-header md:flex">
      <div>
        <h3 className="text-gray-700 dark:text-white text-lg sm:text-2xl font-medium flex gap-3 items-center">
          {img && <img src={img} className="w-8" alt="" />}
          {currentpage}
        </h3>
      </div>
      <ol className="mt-2 md:mt-0 flex flex-wrap items-center whitespace-nowrap min-w-0">
        <li className="text-sm">
          <Link className="flex items-center font-semibold text-primary hover:text-primary truncate" href="#!" scroll={false}>
            {activepage}
            <i className="ti ti-chevrons-right flex-shrink-0 mx-3 overflow-visible text-gray-300 rtl:rotate-180" />
          </Link>
        </li>
        <li className="text-sm text-gray-500 dark:text-white/70" aria-current="page">{mainpage}</li>
      </ol>
    </div>
  );
}

export function ToolHeader({ heading, url, title, innerText = "How to use?", historyRequired = true, demoVideo = true }) {
  const { handleHistoryBox } = SE();
  return (
    <div className="box-header flex flex-wrap justify-between items-center">
      <h5 className="box-title capitalize">{heading}</h5>
      <div className="flex items-center gap-3">
        {demoVideo && (
          <Link href={`https://www.youtube.com/watch?v=${url}`} target="_blank" className="flex items-center gap-1 text-sm hover:underline group">
            <i className="ri-youtube-fill text-red-500 text-lg" />
            <span className="group-hover:underline">{innerText}</span>
          </Link>
        )}
        {demoVideo && historyRequired && <span className="text-gray-300">|</span>}
        {historyRequired && (
          <button onClick={() => handleHistoryBox(true)} className="text-sm text-blue-500 hover:underline flex items-center gap-1">
            <i className="ri-history-fill text-gray-500 text-lg" /> History
          </button>
        )}
      </div>
    </div>
  );
}

export function ActionButtons({ phone, email, followUp = false, dataRow = {} }) {
  const { validatePhoneNumber, validateSendEmail, openFollowUpBox } = SE();
  const noPhone = !phone || phone === "N/A";
  const noEmail = !email || email === "N/A";
  const base = "text-lg leading-none p-2 rounded-full bg-gray-100 dark:bg-bodybg";
  const on = "hover:text-white hover:bg-indigo-500 bg-primary/10";
  const off = "bg-indigo-100 cursor-no-drop";
  return (
    <div className="flex flex-wrap gap-1">
      <button disabled={noPhone} onClick={() => validatePhoneNumber(phone, false, {}, "phone")} title={noPhone ? "No phone" : "Call"}>
        <i className={`ri-phone-line ${base} ${noPhone ? off : on} text-blue-500`} />
      </button>
      <button disabled={noPhone} onClick={() => validatePhoneNumber(phone, false, {}, "whatsapp")} title={noPhone ? "No phone" : "WhatsApp"}>
        <i className={`ri-whatsapp-line ${base} ${noPhone ? off : on} text-green-500`} />
      </button>
      <button disabled={noPhone} onClick={() => validatePhoneNumber(phone, false, {}, "sms")} title={noPhone ? "No phone" : "SMS"}>
        <i className={`ri-message-2-line ${base} ${noPhone ? off : on} text-gray-500`} />
      </button>
      <button disabled={noEmail} onClick={() => validateSendEmail(email)} title={noEmail ? "No email" : "Email"}>
        <i className={`ri-mail-line ${base} ${noEmail ? off : on} text-red-500`} />
      </button>
      {followUp && (
        <button disabled={noPhone} onClick={() => openFollowUpBox(dataRow)} title="Add note">
          <i className={`ri-sticky-note-add-line ${base} ${noPhone ? off : on} text-yellow-600`} />
        </button>
      )}
    </div>
  );
}

export function SnackBar({ content, isOpen }) {
  const { closeSnackBar } = SE();
  return (
    <div className={`fixed w-[30rem] md:w-auto top-4 left-1/2 transform -translate-x-1/2 z-[9999] transition-all duration-200 ${isOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4 pointer-events-none"} capitalize text-sm font-medium bg-${content?.bg} border border-gray-300 alert ${content?.txt} flex items-center justify-between gap-2`} role="alert">
      <div>{content?.txt === "text-success" && <i className="ri-checkbox-circle-fill mr-1" />}{content?.message}</div>
      <button onClick={closeSnackBar}><i className="ri-close-line text-gray-600" /></button>
    </div>
  );
}

export function AdBanner() {
  const { isAdOpen, setIsAdOpen } = SE();
  if (!isAdOpen) return null;
  return (
    <div className="col-span-12 mb-5 relative">
      <Link href="https://tzmichasolutions.com" target="_blank">
        <img src="/uploads/light.png" alt="Banner" className="w-full min-h-24 max-h-52 rounded-sm border border-gray-400 object-cover" />
      </Link>
      <button className="absolute right-1 top-1 bg-white hover:bg-slate-200 text-indigo-500 border border-indigo-500 text-lg px-1 rounded-sm" onClick={() => setIsAdOpen(false)}>
        <i className="ri-close-line" />
      </button>
    </div>
  );
}

export function WhatsAppFinderBtn({ isScraping, totalFound = 0, isFinding, stopScraping, checkWhatsapp }) {
  return (
    <div className="flex items-center gap-1">
      {(totalFound > 0 || isFinding) && (
        <span className={`font-bold py-1 px-3 rounded-full border border-green-600 text-sm ${isFinding ? "animate-pulse" : ""}`}>{totalFound}</span>
      )}
      {isFinding ? (
        <button onClick={stopScraping} className="py-1 px-2 ti-btn bg-green-600 text-white hover:bg-green-500 flex items-center gap-1 text-sm">
          <div className="ti-spinner w-4 h-4" role="status" /> Stop Finding...
        </button>
      ) : (
        <button onClick={checkWhatsapp} disabled={isScraping} className="py-1 px-2 ti-btn bg-green-600 text-white hover:bg-green-500 flex items-center gap-1 text-sm disabled:cursor-not-allowed disabled:opacity-60">
          <i className="ri-whatsapp-line" /> WhatsApp Finder
        </button>
      )}
    </div>
  );
}

export function UpgradeBanner({ type = "upgrade" }) {
  const { user, resellerContactInfo } = SE();
  const isExpiring = type === "expiring";
  return (
    <div className="col-span-12">
      <div className={`box ${isExpiring ? "bg-gradient-to-r from-red-500 to-orange-500" : "bg-gradient-to-r from-primary to-secondary"}`}>
        <div className="box-body">
          <div className="sm:flex flex-wrap justify-between gap-3">
            <div>
              <h2 className="text-xl text-white font-semibold flex items-center gap-2 animate-pulse">
                <i className="ri-alert-line" />
                {isExpiring ? "Expiring Soon!" : "Upgrade to Pro"}
              </h2>
              <p className="mt-1 text-sm text-white/80">
                {isExpiring ? `Your plan expires on ${user?.valid_till?.split("T")[0]}. Contact us to renew.` : "Reach out to your reseller to get your valid plan and enjoy full access!"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link href={`tel:${resellerContactInfo.phone}`} target="_blank" className="ti-btn ti-btn-light my-auto flex items-center gap-1">
                <i className="ri-phone-line" /> Contact Now
              </Link>
              <Link href={`mailto:${resellerContactInfo.email}`} target="_blank" className="ti-btn ti-btn-light my-auto flex items-center gap-1">
                <i className="ri-mail-line" /> Email Now
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
