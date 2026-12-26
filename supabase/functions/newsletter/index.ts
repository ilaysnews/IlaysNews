import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const siteUrl = (Deno.env.get("SITE_URL") || "https://ilaysnews.com").replace(/\/$/, "");
  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Invalid request" }, 400); }
  const action = String(body.action || "");

  if (action === "subscribe") {
    const email = String(body.email || "").trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: "Please enter a valid email address." }, 400);
    }
    if (!resendKey) return json({ error: "Newsletter email is not configured yet." }, 503);

    const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
    const token = Array.from(tokenBytes).map((b) => b.toString(16).padStart(2, "0")).join("");
    const tokenHash = await sha256(token);
    const { data: existing } = await db.from("newsletter_subscribers").select("id,status,created_at").ilike("email", email).maybeSingle();

    if (existing?.status === "confirmed") {
      return json({ message: "If this address can subscribe, a confirmation email will be sent." });
    }
    if (existing?.status === "pending" && Date.now() - Date.parse(existing.created_at) < 60_000) {
      return json({ message: "If this address can subscribe, a confirmation email will be sent." });
    }
    if (existing) {
      const { error } = await db.from("newsletter_subscribers")
        .update({ status: "pending", confirmation_token_hash: tokenHash, confirmed_at: null, unsubscribed_at: null, created_at: new Date().toISOString() })
        .eq("id", existing.id);
      if (error) return json({ error: "Could not save subscription." }, 500);
    } else {
      const { error } = await db.from("newsletter_subscribers")
        .insert({ email, status: "pending", confirmation_token_hash: tokenHash });
      if (error) return json({ error: "Could not save subscription." }, 500);
    }

    const confirmUrl = siteUrl + "/newsletter-confirm.html?token=" + encodeURIComponent(token);
    const emailResult = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + resendKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "ILAYS NEWS <newsletter@ilaysnews.com>",
        to: [email],
        subject: "Xaqiiji isdiiwaangelinta ILAYS NEWS",
        html: '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;line-height:1.7;color:#172233"><h2>Ku soo dhowow ILAYS NEWS</h2><p>Fadlan xaqiiji iimaylkaaga si aad u hesho wararkeena.</p><p><a href="' + confirmUrl + '" style="display:inline-block;padding:13px 20px;background:#d83232;color:white;text-decoration:none;border-radius:4px">Xaqiiji isdiiwaangelinta</a></p><p>Haddii aadan codsan, iska indhatir fariintan.</p></div>',
      }),
    });
    if (!emailResult.ok) {
      console.error("Resend send failed:", await emailResult.text());
      return json({ error: "Could not send the confirmation email. Please try again later." }, 502);
    }
    return json({ message: "Check your inbox for a confirmation link." });
  }

  if (action === "confirm") {
    const token = String(body.token || "");
    if (!/^[a-f0-9]{64}$/.test(token)) return json({ error: "This confirmation link is invalid or expired." }, 400);
    const tokenHash = await sha256(token);
    const { data, error } = await db.from("newsletter_subscribers")
      .select("id,created_at").eq("confirmation_token_hash", tokenHash).eq("status", "pending").maybeSingle();
    if (error || !data || Date.now() - Date.parse(data.created_at) > 24 * 60 * 60 * 1000) return json({ error: "This confirmation link is invalid or expired." }, 400);
    const { error: updateError } = await db.from("newsletter_subscribers")
      .update({ status: "confirmed", confirmation_token_hash: null, confirmed_at: new Date().toISOString() })
      .eq("id", data.id);
    if (updateError) return json({ error: "Could not confirm subscription." }, 500);
    return json({ message: "Your ILAYS NEWS subscription is confirmed. Thank you!" });
  }

  const authHeader = req.headers.get("Authorization") || "";
  const accessToken = authHeader.replace(/^Bearer\s+/i, "");
  if (!accessToken) return json({ error: "Unauthorized" }, 401);
  const userClient = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const { data: userData } = await userClient.auth.getUser(accessToken);
  if (!userData.user) return json({ error: "Unauthorized" }, 401);
  const { data: admin } = await db.from("admin_users").select("user_id").eq("user_id", userData.user.id).maybeSingle();
  if (!admin) return json({ error: "Forbidden" }, 403);

  if (action === "list") {
    const { data, error } = await db.from("newsletter_subscribers")
      .select("id,email,status,created_at,confirmed_at,unsubscribed_at")
      .order("created_at", { ascending: false }).limit(500);
    if (error) return json({ error: "Could not load subscribers." }, 500);
    return json({ subscribers: data || [] });
  }
  if (action === "unsubscribe" || action === "delete") {
    const id = String(body.id || "");
    if (!id) return json({ error: "Missing subscriber id." }, 400);
    const query = action === "delete"
      ? db.from("newsletter_subscribers").delete().eq("id", id)
      : db.from("newsletter_subscribers").update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString(), confirmation_token_hash: null }).eq("id", id);
    const { error } = await query;
    if (error) return json({ error: "Could not update subscriber." }, 500);
    return json({ message: "Subscriber updated." });
  }
  return json({ error: "Unknown action." }, 400);
});
