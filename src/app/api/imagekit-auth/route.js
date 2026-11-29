import { getCurrentAdmin } from "@/lib/auth";
import { imagekit } from "@/lib/imagekit";

export async function GET() {
  const auth = await getCurrentAdmin();
  if (!auth) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  return Response.json(imagekit.getAuthenticationParameters());
}
