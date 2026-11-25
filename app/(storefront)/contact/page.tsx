import type { Metadata } from "next"
import { ContactClient } from "./ContactClient"
import { getStoreSettings, getStaticPage } from "@/lib/supabase/queries"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage("contact")
  return {
    title: page?.seo_title || "Contactez-nous",
    description:
      page?.seo_description ||
      "Contactez l'équipe ProExcel par WhatsApp, téléphone, email ou formulaire. Assistance rapide partout au Maroc.",
  }
}

export default async function ContactPage() {
  const [storeSettings, staticPage] = await Promise.all([
    getStoreSettings(),
    getStaticPage("contact"),
  ])

  return <ContactClient storeSettings={storeSettings} staticPage={staticPage} />
}
