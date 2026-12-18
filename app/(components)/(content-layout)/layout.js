"use client";
export const dynamic = "force-dynamic";
import { useState, useEffect, useRef } from "react";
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
  const headerRef = useRef(null);
  const contentRef = useRef(null);
  const didAnimate = useRef(false);

  useEffect(() => {
    if (didAnimate.current) return;
    didAnimate.current = true;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    import("gsap").then(({ gsap }) => {
      const tl = gsap.timeline();

      if (headerRef.current) {
        tl.fromTo(headerRef.current,
          { y: -10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" }
        );
      }
      if (contentRef.current) {
        tl.fromTo(contentRef.current,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, ease: "power2.out" },
          "-=0.2"
        );
      }
    }).catch(() => {});
  }, []);

  return (
    <div className="eg-shell">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <div className={`eg-workspace${collapsed ? " collapsed" : ""}`}>
        <div ref={headerRef}>
          <Header
            collapsed={collapsed}
            setCollapsed={setCollapsed}
            mobileOpen={mobileOpen}
            setMobileOpen={setMobileOpen}
          />
        </div>
        <div className="eg-content" ref={contentRef}>
          {children}
        </div>
      </div>
      <GlobalModals />
    </div>
  );
}
