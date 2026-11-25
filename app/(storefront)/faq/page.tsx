import type { Metadata } from "next"
import { FAQClient } from "./FAQClient"
import { getFaqCategoriesWithItems, getStaticPage, getStoreSettings } from "@/lib/supabase/queries"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage("faq")
  return {
    title: page?.seo_title || "Foire Aux Questions (FAQ)",
    description:
      page?.seo_description ||
      "Toutes les réponses à vos questions sur les commandes, la livraison au Maroc, le paiement et les retours sur ProExcel.",
  }
}

export default async function FAQPage() {
  const [categories, staticPage, storeSettings] = await Promise.all([
    getFaqCategoriesWithItems(),
    getStaticPage("faq"),
    getStoreSettings(),
  ])

  return (
    <FAQClient
      initialCategories={categories}
      staticPage={staticPage}
      storeSettings={storeSettings}
    />
  )
}
