"use client";
export const dynamic = "force-dynamic";
import { useState } from "react";
import Sidebar from "@/shared/components/layout/Sidebar";
import Header from "@/shared/components/layout/Header";
import { SnackBar } from "@/shared/components/ui/index";
import { SuccessModal, LimitErrorModal, PhoneModal, WhatsAppModal, SMSModal, EmailModal } from "@/shared/components/modals/index";
import { SE } from "@/shared/context/AppContext";

function GlobalModals() {
  const { contactNum, localUser, whatsAppNum, smsNum, sendEmail, snackOpen, snackMessage } = SE();
  return (
    <>
      <SnackBar content={snackMessage} isOpen={snackOpen} />
      <SuccessModal />
      <LimitErrorModal />
      {contactNum && <PhoneModal number={contactNum} code={localUser?.countryCode} />}
      {whatsAppNum && <WhatsAppModal number={whatsAppNum} code={localUser?.countryCode} />}
      {smsNum && <SMSModal number={smsNum} code={localUser?.countryCode} />}
      {sendEmail && <EmailModal email={sendEmail} />}
    </>
  );
}

export default function ContentLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="eg-shell">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <div className={`eg-workspace${collapsed ? " collapsed" : ""}`}>
        <Header
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />
        <div className="eg-content">
          {children}
        </div>
      </div>
      <GlobalModals />
    </div>
  );
}
