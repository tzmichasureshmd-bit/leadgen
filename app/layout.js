import { AppProvider } from "@/shared/context/AppContext";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

export const metadata = {
  title: "Tzmicha LeadGen v2.0",
  description: "Advanced Lead Generation Platform — Tzmicha IT Solutions",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="/assets/css/style.css" />
        <link rel="stylesheet" href="/assets/css/tzmicha.css" />
        <link rel="stylesheet" href="/assets/iconfonts/RemixIcons/fonts/remixicon.css" />
        <link rel="stylesheet" href="/assets/iconfonts/tabler-icons/webfont/tabler-icons.min.css" />
      </head>
      <body suppressHydrationWarning>
        <AppProvider>
          {children}
          <ToastContainer position="top-right" autoClose={3000} />
        </AppProvider>
      </body>
    </html>
  );
}
