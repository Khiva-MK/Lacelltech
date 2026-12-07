import type { Metadata, Viewport } from "next";
import { Manrope, DM_Sans } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-heading" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL("https://lacelltech.ca"),
  title: { default: "LaCell Tech | Phone & Computer Repair in LaSalle", template: "%s | LaCell Tech" },
  description: "Local phone, tablet and computer repair plus technology products in LaSalle, Ontario. Call LaCell Tech at 519-962-3005.",
  keywords: ["phone repair LaSalle", "computer repair Windsor", "iPhone repair LaSalle", "LaCell Tech"],
  alternates: { canonical: "https://lacelltech.ca" },
  openGraph: { title: "LaCell Tech", description: "Technology repair and support in LaSalle, Ontario.", url: "https://lacelltech.ca", siteName: "LaCell Tech", locale: "en_CA", type: "website" },
};

export const viewport: Viewport = { themeColor: "#ffb000", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ComputerStore",
    name: "LaCell Tech",
    description: "Phone, tablet and computer repair and technology retail in LaSalle, Ontario.",
    url: "https://lacelltech.ca",
    telephone: "+1-519-962-3005",
    address: {
      "@type": "PostalAddress",
      streetAddress: "5841 Malden Road, Unit 150",
      addressLocality: "LaSalle",
      addressRegion: "ON",
      postalCode: "N9H 1S3",
      addressCountry: "CA",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "10:00",
        closes: "19:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "11:00",
        closes: "17:00",
      },
    ],
    sameAs: [
      "https://www.facebook.com/lacelltech/",
      "https://www.instagram.com/lacelltech/",
    ],
  };
  return (
    <html lang="en-CA">
      <body className={`${manrope.variable} ${dmSans.variable}`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
      </body>
    </html>
  );
}
