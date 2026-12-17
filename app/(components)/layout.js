"use client";
export const dynamic = "force-dynamic";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { SE } from "@/shared/context/AppContext";
import axios from "@/shared/lib/axios";

export default function ComponentsLayout({ children }) {
  const router = useRouter();
  const { updateLoginStatement, loginStatement } = SE();

  useEffect(() => {
    const token = Cookies.get("authToken");
    if (!token) { router.push("/"); return; }
    if (!loginStatement.user_verify) {
      (async () => {
        try {
          const res = await axios.get("/api/auth/me");
          const user = res.data;
          updateLoginStatement({
            token,
            local_user: { name: user.name, email: user.email, token, country: user.country || "India", countryCode: user.countryCode || "91", countryISO: user.countryISO || "IN" },
            user_verify: true,
            userData: user,
          });
        } catch (_) { router.push("/"); }
      })();
    }
  }, []);

  return <>{children}</>;
}
