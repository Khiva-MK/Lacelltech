// Cloudflare Worker for lacelltech.ca.
// Serves the static site (deploy/cloudflare) and handles the website forms:
// POST /api/enquiry -> emails the submission to the store inbox via Email Routing.
import { EmailMessage } from "cloudflare:email";

const FROM = "website@lacelltech.ca";
const TO = "lacelltech@gmail.com"; // must be a verified Email Routing destination

const FIELDS = {
  name: "Name", phone: "Phone", email: "Email", category: "Device category",
  manufacturer: "Manufacturer", model: "Device model", issue: "Repair issue",
  preferred: "Preferred contact", message: "Message", details: "Details",
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const clean = (v, max) => String(v ?? "").replace(/\r/g, "").trim().slice(0, max);
const oneLine = (v) => v.replace(/[\n\t]+/g, " ");

function encodeHeader(text) {
  return /^[\x20-\x7e]*$/.test(text) ? text : `=?UTF-8?B?${btoa(unescape(encodeURIComponent(text)))}?=`;
}

async function handleEnquiry(request, env) {
  let data;
  try {
    data = Object.fromEntries(await request.formData());
  } catch {
    return json({ ok: false, error: "Invalid submission." }, 400);
  }

  // Spam traps: hidden field must stay empty; humans take more than 3 seconds.
  if (clean(data.website, 200) || Date.now() - Number(data.started || 0) < 3000) {
    return json({ ok: true });
  }

  const form = data.form === "repair-quote" ? "Repair quote request" : "Website enquiry";
  const values = {};
  for (const key of Object.keys(FIELDS)) {
    const v = clean(data[key], key === "message" || key === "details" ? 4000 : 200);
    if (v) values[key] = key === "message" || key === "details" ? v : oneLine(v);
  }

  if (!values.name) return json({ ok: false, error: "Please enter your name." }, 400);
  if (!values.phone && !values.email) return json({ ok: false, error: "Please enter a phone number or email." }, 400);
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    return json({ ok: false, error: "Please enter a valid email address." }, 400);
  }

  const body = [
    `${form} from lacelltech.ca`,
    "",
    ...Object.entries(values).map(([k, v]) => `${FIELDS[k]}: ${v.includes("\n") ? "\n" + v : v}`),
    "",
    `Sent: ${new Date().toLocaleString("en-CA", { timeZone: "America/Toronto" })}`,
  ].join("\r\n");

  const headers = [
    `From: LaCell Tech Website <${FROM}>`,
    `To: ${TO}`,
    `Subject: ${encodeHeader(`${form}: ${values.name}${values.category ? " - " + values.category : ""}`)}`,
    `Message-ID: <${crypto.randomUUID()}@lacelltech.ca>`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
  ];
  if (values.email) headers.push(`Reply-To: ${values.email}`);

  try {
    await env.SEND_EMAIL.send(new EmailMessage(FROM, TO, headers.join("\r\n") + "\r\n\r\n" + body));
  } catch (err) {
    console.error("Email send failed", err);
    return json({ ok: false, error: "Sorry, your message could not be sent. Please call 519-962-3005." }, 502);
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/enquiry") {
      if (request.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405);
      return handleEnquiry(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
