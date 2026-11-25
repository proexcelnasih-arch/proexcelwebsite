import type { Metadata } from "next"
import { getStaticPage } from "@/lib/supabase/queries"
import { StaticPageRenderer } from "@/components/storefront/StaticPageRenderer"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStaticPage("a-propos")
  return {
    title: page?.seo_title || "À Propos de ProExcel",
    description: page?.seo_description || "Découvrez notre histoire et nos engagements.",
  }
}

export default async function AProposPage() {
  const page = await getStaticPage("a-propos")
  return <StaticPageRenderer page={page} />
}

