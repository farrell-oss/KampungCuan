// Supabase Edge Function: menerima webhook Saweria dan menambahkan diamond.
// URL webhook di Saweria:  https://<project>.supabase.co/functions/v1/saweria-webhook?token=<WEBHOOK_TOKEN>
// Secret yang perlu diatur: WEBHOOK_TOKEN (string acak buatanmu).
// SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY sudah tersedia otomatis di edge function.
import { createClient } from "npm:@supabase/supabase-js@2";

Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (req.method !== "POST") return new Response("ok", { status: 200 });
  if (url.searchParams.get("token") !== Deno.env.get("WEBHOOK_TOKEN")) return new Response("forbidden", { status: 403 });

  let body: any;
  try { body = await req.json(); } catch { return new Response("bad json", { status: 400 }); }

  const id = String(body.id ?? body.donation_id ?? crypto.randomUUID());
  const amount = Number(body.amount_raw ?? body.amount ?? 0);
  const message = String(body.message ?? "") + " " + String(body.donator_name ?? "");
  const match = message.toUpperCase().match(/KC[A-Z0-9]{6}/);
  if (!match || !amount) return new Response(JSON.stringify({ ok: true, note: "tanpa kode akun" }), { status: 200 });

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await sb.rpc("credit_topup", {
    p_id: id, p_code: match[0], p_amount: Math.round(amount), p_donator: String(body.donator_name ?? ""), p_raw: body,
  });
  if (error) return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
  return new Response(JSON.stringify({ ok: true, diamonds: data }), { status: 200, headers: { "Content-Type": "application/json" } });
});
