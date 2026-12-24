import type { Metadata } from "next";
import "./globals.css";
import { PortalHeader } from "@/components/PortalHeader";

export const metadata: Metadata = {
  title: "VARSHIT JOURNEY — Private Itinerary Portal",
  description:
    "Independently operated private itinerary portal by VARSHIT JOURNEY. Not affiliated with IRCTC, Indian Railways, or any insurance company.",
  icons: {
    icon: "/varshit-journey-logo.png",
    shortcut: "/varshit-journey-logo.png",
    apple: "/varshit-journey-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-white text-[#111827] antialiased">
        <PortalHeader />
        <main className="flex-1 flex flex-col bg-white">{children}</main>
      </body>
    </html>
  );
}
