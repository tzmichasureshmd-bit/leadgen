import Link from "next/link";
export default function NotFound() {
  return (
    <html><body>
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <h1 className="text-9xl font-black text-indigo-500 mb-4">404</h1>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Page Not Found</h2>
          <p className="text-gray-500 mb-8">The page you are looking for does not exist.</p>
          <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-colors font-medium">
            <i className="ri-home-line" /> Go Home
          </Link>
        </div>
      </div>
    </body></html>
  );
}
