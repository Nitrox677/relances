import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Ouvre le PDF d'une facture via un lien signé valable 60 secondes.
export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/tableau-de-bord/factures/[id]/pdf">,
) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const { data: invoice } = await supabase
    .from("invoices")
    .select("pdf_path")
    .eq("id", id)
    .maybeSingle();

  if (!invoice?.pdf_path) {
    return NextResponse.redirect(new URL("/tableau-de-bord", request.url));
  }
  const { data } = await supabase.storage
    .from("factures")
    .createSignedUrl(invoice.pdf_path, 60);
  if (!data?.signedUrl) {
    return NextResponse.redirect(new URL("/tableau-de-bord", request.url));
  }
  return NextResponse.redirect(data.signedUrl);
}
