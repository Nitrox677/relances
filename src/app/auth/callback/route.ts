import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Le lien magique renvoie ici avec un code à échanger contre une session.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const target = new URL("/tableau-de-bord", request.url);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(target);
  }

  const login = new URL("/connexion", request.url);
  login.searchParams.set("erreur", "lien");
  return NextResponse.redirect(login);
}
