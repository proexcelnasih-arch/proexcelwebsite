import type { Metadata } from "next"
import { getStaticPage } from "@/lib/supabase/queries"
import { StaticPageRenderer } from "@/components/storefront/StaticPageRenderer"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage("mentions-legales")
  return {
    title: page?.seo_title || "Mentions Légales",
    description: page?.seo_description || "Mentions Légales de la librairie ProExcel.",
  }
}

export default async function MentionsLegalesPage() {
  const page = await getStaticPage("mentions-legales")
  return <StaticPageRenderer page={page} />
}

