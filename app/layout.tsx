import type { Metadata } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/Toast"
import { brandName, phone, whatsappNumber, email, address, socialUrls } from "@/lib/site-config"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: `${brandName} — Fournitures Scolaires, de Bureau & Librairie`,
    template: `%s | ${brandName}`,
  },
  description:
    `${brandName} à Casablanca. Fournitures scolaires, de bureau et librairie en ligne. Livraison partout au Maroc.`,
  keywords: [
    "proexcel",
    "papeterie proexcel",
    "papeterie casablanca",
    "fournitures scolaires maroc",
    "livres scolaires casablanca",
    "fournitures de bureau",
  ],
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  openGraph: {
    type: "website",
    locale: "fr_MA",
    siteName: brandName,
    title: `${brandName} — Fournitures Scolaires, de Bureau & Librairie`,
    description:
      `Fournitures scolaires, de bureau et librairie en ligne. Tél : ${phone}.`,
  },
  twitter: {
    card: "summary_large_image",
    title: `${brandName} — Fournitures Scolaires, de Bureau & Librairie`,
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" dir="ltr" className={jakarta.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Organization structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: brandName,
              url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://proexcel.ma",
              email: email,
              telephone: `+${whatsappNumber}`,
              description: "Papeterie, librairie et fournitures scolaires au Maroc.",
              contactPoint: {
                "@type": "ContactPoint",
                telephone: `+${whatsappNumber}`,
                contactType: "customer service",
                availableLanguage: ["French", "Arabic"],
              },
              address: {
                "@type": "PostalAddress",
                addressCountry: "MA",
                addressLocality: address,
              },
            }),
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <Toaster>{children}</Toaster>
      </body>
    </html>
  )
}
