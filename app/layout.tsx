import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Outfit } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BatchAnnouncementBar from "@/components/BatchAnnouncementBar";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import ChromeVisibility from "@/components/ChromeVisibility";
import { ServiceWorkerRegistrar } from "@/components/PwaManager";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
  weight: ["600", "700", "800"],
});

export const viewport: Viewport = {
  themeColor: "#0a1128",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://srscomputerinstitute.in"),
  title: {
    default: "SRS Computer Institute | Best Computer Coaching in Sikar, Rajasthan",
    template: "%s | SRS Computer Institute Sikar",
  },
  description:
    "Leading Computer Training Institute Near Getwell Hospital, Sakpura Mohlla, Sikar. 100% practical classes in Data Analytics, Python, Full Stack Web Development, Advanced Excel, Tally Prime with GST, UI/UX, and Digital Marketing with verified certificates.",
  keywords: [
    "SRS Computer Institute",
    "Computer Institute in Sikar",
    "Best Computer Coaching in Sikar",
    "Sakpura Mohlla Computer Classes",
    "Data Analytics Course in Sikar",
    "Python Classes in Sikar",
    "Full Stack Web Development Sikar",
    "Advanced Excel Course Sikar",
    "Tally Prime GST Coaching Sikar",
    "Graphic Designing Sikar",
    "Digital Marketing Course in Sikar",
    "Certificate Verification SRS Institute",
  ],
  authors: [{ name: "SRS Computer Institute" }],
  creator: "SRS Computer Institute",
  publisher: "SRS Computer Institute",
  alternates: {
    canonical: "https://srscomputerinstitute.in",
  },
  openGraph: {
    title: "SRS Computer Institute | Best Computer Coaching in Sikar",
    description:
      "Premier job-oriented IT & computer education Near Getwell Hospital, Sakpura Mohlla, Sikar. 100% practical lab training with industry-recognized certificate verification.",
    url: "https://srscomputerinstitute.in",
    siteName: "SRS Computer Institute",
    images: [
      {
        url: "/logo.jpg",
        width: 800,
        height: 800,
        alt: "SRS Computer Institute Sikar Logo",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SRS Computer Institute Sikar",
    description: "Premier Computer & IT Education Near Getwell Hospital, Sakpura Mohlla, Sikar. Practical Training & Verified Certification.",
    images: ["/logo.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/icons/icon-192.png",
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SRS Student",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      "@id": "https://srscomputerinstitute.in/#organization",
      name: "SRS Computer Institute",
      alternateName: ["SRS Institute Sikar", "SRS Computer Classes"],
      url: "https://srscomputerinstitute.in",
      logo: "https://srscomputerinstitute.in/logo.jpg",
      image: "https://srscomputerinstitute.in/logo.jpg",
      description:
        "Premier computer coaching and vocational IT training institute in Sikar, Rajasthan offering certified courses in Data Science, Full Stack Web Development, Tally Prime with GST, and Digital Marketing.",
      telephone: "+91-9057683380",
      email: "srsdigitalvision3380@gmail.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Near Getwell Hospital, Sakpura Mohlla",
        addressLocality: "Sikar",
        addressRegion: "Rajasthan",
        postalCode: "332001",
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 27.610538,
        longitude: 75.139902,
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          opens: "09:00",
          closes: "19:00",
        },
      ],
      priceRange: "₹₹",
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "4.9",
        reviewCount: "128",
        bestRating: "5",
        worstRating: "1",
      },
    },
    {
      "@type": "LocalBusiness",
      "@id": "https://srscomputerinstitute.in/#localbusiness",
      name: "SRS Computer Institute Sikar",
      telephone: "+91-9057683380",
      url: "https://srscomputerinstitute.in",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Near Getwell Hospital, Sakpura Mohlla",
        addressLocality: "Sikar",
        addressRegion: "Rajasthan",
        postalCode: "332001",
        addressCountry: "IN",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${outfit.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-[#f8fafc] text-[#1e293b] antialiased">
        <ServiceWorkerRegistrar />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[99999] focus:px-4 focus:py-2 focus:bg-[#0f172a] focus:text-white focus:rounded-lg focus:shadow-lg focus:font-bold"
        >
          Skip to main content
        </a>
        <ChromeVisibility>
          <BatchAnnouncementBar />
          <Navbar />
        </ChromeVisibility>
        <div id="main-content" className="flex-grow flex flex-col">
          {children}
        </div>
        <ChromeVisibility>
          <Footer />
          <WhatsAppFloat />
        </ChromeVisibility>
      </body>
    </html>
  );
}
