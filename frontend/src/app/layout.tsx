import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "AcquireAI – Autonomous Customer Acquisition",
  description: "AI-powered autonomous customer acquisition platform. Find, engage, and convert customers intelligently.",
  keywords: ["AI", "CRM", "customer acquisition", "sales automation", "lead scoring"],
  openGraph: {
    title: "AcquireAI",
    description: "Autonomous AI agents that find, engage, and convert customers.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      </head>
      <body className="antialiased bg-[#09090b] text-zinc-100 min-h-screen">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#18181b",
              color: "#fafafa",
              border: "1px solid #3f3f46",
              borderRadius: "10px",
              fontSize: "14px",
            },
            success: { iconTheme: { primary: "#6366f1", secondary: "#18181b" } },
            error:   { iconTheme: { primary: "#ef4444", secondary: "#18181b" } },
          }}
        />
      </body>
    </html>
  );
}
