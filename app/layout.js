import "./globals.css";
import { AppProvider } from "@/shared/context/AppContext";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

export const metadata = {
  title: "Tzmicha LeadGen v2.0",
  description: "Advanced Lead Generation Platform — Tzmicha IT Solutions",
};

// Injected before React hydrates — prevents theme flash
const themeScript = `
(function(){
  try {
    var t = localStorage.getItem('tz-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', t);
  } catch(e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="icon" href="/favicon.ico" sizes="any" />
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
