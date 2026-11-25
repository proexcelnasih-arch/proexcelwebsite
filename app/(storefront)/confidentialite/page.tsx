import type { Metadata } from "next"
import { getStaticPage } from "@/lib/supabase/queries"
import { StaticPageRenderer } from "@/components/storefront/StaticPageRenderer"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage("confidentialite")
  return {
    title: page?.seo_title || "Politique de Confidentialité",
    description: page?.seo_description || "Protection des données et confidentialité chez ProExcel.",
  }
}

export default async function ConfidentialitePage() {
  const page = await getStaticPage("confidentialite")
  return <StaticPageRenderer page={page} />
}

