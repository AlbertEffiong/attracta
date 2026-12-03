const RESEND_ENDPOINT = "https://api.resend.com/emails";

export function isEmailEnabled() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function sendEmail({ to, subject, html, text, replyTo }) {
  if (!isEmailEnabled()) return { skipped: true };

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const recipients = Array.isArray(to) ? to : [to];

  const response = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: recipients.filter(Boolean),
      subject,
      html,
      text,
      ...(replyTo ? { reply_to: replyTo } : {})
    }),
    cache: "no-store"
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Resend request failed.");
  }
  return data;
}

export function wrapEmail({ title, body }) {
  return `<!doctype html>
<html><body style="margin:0;background:#f5f2ec;font-family:Georgia,'Times New Roman',serif;color:#171717;">
  <div style="max-width:560px;margin:0 auto;padding:40px 32px;">
    <div style="font-size:13px;letter-spacing:0.28em;text-transform:uppercase;color:#d71920;">Attracta Couture</div>
    <h1 style="font-size:26px;font-weight:400;margin:18px 0 24px;">${escapeHtml(title)}</h1>
    <div style="font-size:15px;line-height:1.7;color:#333;">${body}</div>
    <div style="margin-top:32px;font-size:12px;color:#8a8a8a;">Made with care in Abuja · Attracta Couture</div>
  </div>
</body></html>`;
}

export { escapeHtml };