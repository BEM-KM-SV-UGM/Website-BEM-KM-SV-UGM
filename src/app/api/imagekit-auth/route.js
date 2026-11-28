import { createClient } from "@/lib/supabase/server";
import { imagekit } from "@/lib/imagekit";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  return Response.json(imagekit.getAuthenticationParameters());
}
