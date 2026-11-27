import { Navbar } from "@/components/layout/Navbar"
import { CategoryNav, MobileCategoryStrip } from "@/components/layout/CategoryNav"
import { Footer } from "@/components/layout/Footer"
import { FloatingChatButton } from "@/components/layout/FloatingChatButton"
import { AnnouncementBar } from "@/components/layout/AnnouncementBar"
import { ThemeInjector } from "@/components/layout/ThemeInjector"
import { getStoreSettings, getThemeSettings, getPublishedStaticPages } from "@/lib/supabase/queries"
import { whatsappNumber } from "@/lib/site-config"

export const dynamic = "force-dynamic"

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [storeSettings, themeSettings, publishedPages] = await Promise.all([
    getStoreSettings(),
    getThemeSettings(),
    getPublishedStaticPages(),
  ])
  const logoUrl = storeSettings?.logo_url ?? null
  const socialLinks =
    storeSettings?.social_links &&
    typeof storeSettings.social_links === "object" &&
    !Array.isArray(storeSettings.social_links)
      ? (storeSettings.social_links as Record<string, string>)
      : null

  return (
    <div className="flex flex-col min-h-screen bg-[var(--color-background)]">
      {/* Dynamic Store Theme CSS Variables */}
      <ThemeInjector theme={themeSettings} />

      {/* Announcement bar — maroon, non-sticky, scrolls away */}
      <AnnouncementBar />
      {/* Global header */}
      <Navbar logoUrl={logoUrl} storeName={storeSettings?.store_name} />
      <CategoryNav />
      <MobileCategoryStrip />

      {/* Page content */}
      <main className="flex-1" id="main-content" tabIndex={-1}>
        {children}
      </main>

      {/* Footer */}
      <Footer logoUrl={logoUrl} storeSettings={storeSettings} publishedPages={publishedPages} />

      {/* Global Floating Chat */}
      <FloatingChatButton
        whatsappNumber={
          socialLinks?.whatsapp || storeSettings?.contact_phone || whatsappNumber
        }
      />
    </div>
  )
}
