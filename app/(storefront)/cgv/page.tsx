import type { Metadata } from "next"
import { getStaticPage } from "@/lib/supabase/queries"
import { StaticPageRenderer } from "@/components/storefront/StaticPageRenderer"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage("cgv")
  return {
    title: page?.seo_title || "Conditions Générales de Vente",
    description: page?.seo_description || "Conditions Générales de Vente de ProExcel.",
  }
}

export default async function CgvPage() {
  const page = await getStaticPage("cgv")
  return <StaticPageRenderer page={page} />
}

