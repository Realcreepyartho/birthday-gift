import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const OWNER_EMAIL = Deno.env.get("OWNER_EMAIL");
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") ?? "Arya Mailbox <onboarding@resend.dev>";

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  if (!RESEND_API_KEY || !OWNER_EMAIL) {
    return new Response("Email secrets not configured", { status: 500 });
  }

  try {
    const payload = await req.json();
    const record = payload?.record;

    if (!record?.message) {
      return new Response("Invalid webhook payload", { status: 400 });
    }

    const sender = record.sender_name ? record.sender_name : "Arya (no name entered)";

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [OWNER_EMAIL],
        subject: "New wish arrived in Arya's Secret Mailbox",
        html: `
          <div style="font-family: Georgia, serif; background: #FAF5EB; padding: 28px; color: #1F1916;">
            <h2 style="color: #C81D25; margin-top: 0;">A new wish has arrived!</h2>
            <p><strong>From:</strong> ${sender.replace(/</g, "&lt;")}</p>
            <blockquote style="background: #FFFDF8; border-left: 4px solid #D95D24; padding: 16px; margin: 16px 0; white-space: pre-wrap;">
              ${String(record.message).replace(/</g, "&lt;")}
            </blockquote>
            <p style="font-size: 13px; color: #6B5E57;">Open your private Owner Inbox to mark it as read.</p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return new Response(errText, { status: 502 });
    }

    return new Response(JSON.stringify({ sent: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(String(err), { status: 500 });
  }
});
