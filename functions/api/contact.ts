/**
 * POST /api/contact - form mailer (Cloudflare Pages Function + Nodemailer).
 * Sends (1) the inquiry to the team and (2) a thank-you email to the client, through Gmail SMTP.
 *
 * Settings: Cloudflare dashboard > Pages project > Settings > Variables and Secrets
 * (locally: .dev.vars, see .dev.vars.example).
 */
import { Buffer } from 'node:buffer';
import net from 'node:net';
import tls from 'node:tls';
import nodemailer from 'nodemailer';

interface Env {
  /** Gmail address that sends the emails */
  GMAIL_USER?: string;
  /** Google App Password (not the normal Gmail password) */
  GMAIL_APP_PASSWORD?: string;
  /** Sender shown to clients. Must be a verified "Send mail as" address in that Gmail account. */
  FROM_EMAIL?: string;
  /** Inbox that receives the inquiries. Defaults to GMAIL_USER. */
  ADMIN_EMAIL?: string;
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  ASSETS: { fetch: (input: Request | URL | string) => Promise<Response> };
}

interface Context {
  request: Request;
  env: Env;
  waitUntil: (promise: Promise<unknown>) => void;
}

const SITE_NAME = 'Weddings Planner Morocco';
const SITE_DOMAIN = 'weddingsplannermorocco.com';
const GOLD = '#d4af37';

const TEXTS = {
  en: {
    subject: "Thank You - We've Received Your Inquiry",
    title: 'Thank You',
    hello: (name: string) => `Dear ${name},`,
    intro: `It was a pleasure to receive your inquiry. At ${SITE_NAME}, we specialize in crafting extraordinary stories in the most magical corners of Morocco.`,
    next: 'Our team is carefully reviewing your vision, and we will reach out to you personally within the next 24 hours to schedule a consultation.',
    quote: 'Luxury is in each detail, and magic is in the moment.',
  },
  fr: {
    subject: 'Merci - Nous avons bien reçu votre demande',
    title: 'Merci',
    hello: (name: string) => `Bonjour ${name},`,
    intro: `Nous avons eu le plaisir de recevoir votre demande. Chez ${SITE_NAME}, nous créons des histoires extraordinaires dans les lieux les plus magiques du Maroc.`,
    next: 'Notre équipe étudie votre projet avec attention et vous contactera personnellement sous 24 heures pour convenir d’un rendez-vous.',
    quote: 'Le luxe est dans chaque détail, la magie est dans l’instant.',
  },
};

const respond = (status: number, success: boolean, message: string) =>
  Response.json({ success, message }, { status });

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const layout = (lang: string, content: string, centered = false) => `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8">
<style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Inter:wght@300;400&display=swap');
  body { font-family: 'Inter', Arial, sans-serif; background-color: #fdfaf5; margin: 0; padding: 0; color: #1a1a1a; }
  .container { max-width: 600px; margin: 40px auto; background: #ffffff; padding: 60px 40px; border: 1px solid rgba(212,175,55,0.1); }
  .header { text-align: center; margin-bottom: 50px; }
  .divider { height: 1px; background: linear-gradient(to right, transparent, ${GOLD}, transparent); margin: 40px 0; opacity: 0.4; }
  .label { font-size: 10px; text-transform: uppercase; letter-spacing: 2.5px; color: ${GOLD}; margin-bottom: 8px; }
  .value { font-family: 'Playfair Display', Georgia, serif; font-size: 17px; margin-bottom: 25px; line-height: 1.6; color: #1a1a1a; }
  .footer { text-align: center; font-size: 11px; color: #999; margin-top: 50px; letter-spacing: 1.5px; text-transform: uppercase; }
  h1 { font-family: 'Playfair Display', Georgia, serif; font-weight: 400; letter-spacing: 3px; font-size: 26px; text-align: center; margin-bottom: 45px; text-transform: uppercase; }
  p { font-size: 16px; line-height: 1.8; }
  .quote { font-style: italic; color: ${GOLD}; margin-top: 20px; }
</style></head><body><div class="container"${centered ? ' style="text-align:center;"' : ''}>${content}</div></body></html>`;

export const onRequestPost = async ({ request, env, waitUntil }: Context): Promise<Response> => {
  // Only accept submissions made from this site's own pages.
  const origin = request.headers.get('Origin');
  if (origin !== new URL(request.url).origin) {
    return respond(403, false, 'Forbidden');
  }

  const user = env.GMAIL_USER?.trim();
  // Google displays app passwords in groups of four; the spaces are not part of the password.
  const pass = env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
  if (!user || !pass) {
    console.error('GMAIL_USER or GMAIL_APP_PASSWORD is not set');
    return respond(500, false, 'Server mail configuration is incomplete');
  }

  let data: Record<string, unknown>;
  try {
    data = await request.json();
  } catch {
    return respond(400, false, 'No data received');
  }
  if (!data || typeof data !== 'object') return respond(400, false, 'No data received');

  const field = (key: string, fallback = '') => {
    const value = data[key];
    const text = typeof value === 'string' || typeof value === 'number' ? String(value).trim().slice(0, 5000) : '';
    return text || fallback;
  };
  const line = (key: string, fallback = '') => field(key, fallback).replace(/\s+/g, ' ').slice(0, 200);

  const name = line('contact_name');
  const email = line('contact_email');
  if (!name || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) {
    return respond(422, false, 'Missing or invalid required fields (Name or Email)');
  }

  // The contact page sends the dialling code and the currency as separate fields.
  let phone = line('contact_phone', 'N/A');
  const dialCode = line('country_code');
  if (phone !== 'N/A' && dialCode && !phone.startsWith('+')) phone = `${dialCode} ${phone}`;
  let budget = line('estimated_budget', 'N/A');
  if (budget !== 'N/A' && line('currency')) budget += ` (${line('currency')})`;

  const service = line('service_type', 'General Inquiry');
  const message = field('message', 'N/A');
  const details: Array<[string, string]> = [
    ['Event Profile', service],
    ['Estimated Date', line('preferred_date', 'TBD')],
    ['Guests', line('number_of_guests', 'N/A')],
    ['Preferred Location', line('preferred_location', 'N/A')],
    ['Estimated Budget', budget],
  ];

  const host = env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(env.SMTP_PORT || 465);
  const secure = port === 465;
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
    // Open the connection ourselves. Nodemailer's own DNS lookup drops every address on
    // Cloudflare ("Failed to resolve IPv4 addresses with current network") and then times out;
    // the Workers runtime resolves the host name itself when it is given the name.
    getSocket: (_options: unknown, callback: (err: Error | null, socketOptions?: object) => void) => {
      let done = false;
      const finish = (err: Error | null, socketOptions?: object) => {
        if (done) return;
        done = true;
        callback(err, socketOptions);
      };
      const socket = secure
        ? tls.connect({ host, port }, () => finish(null, { connection: socket, secured: true }))
        : net.connect({ host, port }, () => finish(null, { connection: socket }));
      socket.once('error', (err: Error) => finish(err));
    },
  });

  const from = { name: SITE_NAME, address: env.FROM_EMAIL?.trim() || user };
  const adminEmail = env.ADMIN_EMAIL?.trim() || user;

  // The logo is embedded in the email. A missing logo must never block an inquiry.
  let logo = `<strong>${SITE_NAME.toUpperCase()}</strong>`;
  const attachments: Array<{ filename: string; content: Buffer; cid: string }> = [];
  try {
    const file = await env.ASSETS.fetch(new URL('/email-logo.png', request.url));
    if (file.ok && file.headers.get('Content-Type')?.startsWith('image/')) {
      attachments.push({ filename: 'logo.png', content: Buffer.from(await file.arrayBuffer()), cid: 'logo' });
      logo = `<img src="cid:logo" width="140" alt="${SITE_NAME}">`;
    }
  } catch (error) {
    console.error('Email logo could not be loaded:', error);
  }

  // 1. Inquiry to the team
  try {
    await transporter.sendMail({
      from,
      to: adminEmail,
      replyTo: { name, address: email },
      subject: `PRIVATE INQUIRY: ${name} - ${service}`,
      attachments,
      text: [
        'New inquiry',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        ...details.map(([label, value]) => `${label}: ${value}`),
        '',
        message,
      ].join('\n'),
      html: layout(
        'en',
        `<div class="header">${logo}</div>
        <h1>New Event Inquiry</h1>
        <div class="label">Client Details</div>
        <div class="value"><strong>${escapeHtml(name)}</strong><br>${escapeHtml(email)}<br>${escapeHtml(phone)}</div>
        <div class="divider"></div>
        ${details.map(([label, value]) => `<div class="label">${label}</div><div class="value">${escapeHtml(value)}</div>`).join('')}
        <div class="divider"></div>
        <div class="label">Client's Vision</div>
        <div class="value">${escapeHtml(message).replace(/\r?\n/g, '<br>')}</div>
        <div class="footer">${SITE_NAME} &bull; Internal Lead Notification</div>`,
      ),
    });
  } catch (error) {
    console.error('Inquiry email failed:', error);
    return respond(502, false, 'Your request could not be sent. Please try again or contact us on WhatsApp.');
  }

  // 2. Thank-you to the client, after the response. The team already has the inquiry,
  //    so a failure here is only logged.
  const lang = line('language').toLowerCase().startsWith('fr') ? 'fr' : 'en';
  const t = TEXTS[lang];
  waitUntil(
    transporter
      .sendMail({
        from,
        to: { name, address: email },
        replyTo: from,
        subject: t.subject,
        attachments,
        text: `${t.hello(name)}\n\n${t.intro}\n\n${t.next}\n\n${SITE_NAME}\nhttps://www.${SITE_DOMAIN}`,
        html: layout(
          lang,
          `<div class="header">${logo}</div>
          <h1 style="color:${GOLD};">${t.title}</h1>
          <p>${escapeHtml(t.hello(name))}</p>
          <p style="margin-bottom:30px;">${t.intro}</p>
          <p>${t.next}</p>
          <div class="divider"></div>
          <p class="quote">&ldquo;${t.quote}&rdquo;</p>
          <div class="footer"><a href="https://www.${SITE_DOMAIN}" style="color:#999;text-decoration:none;">${SITE_DOMAIN}</a></div>`,
          true,
        ),
      })
      .catch((error: unknown) => console.error('Thank-you email failed:', error)),
  );

  return respond(200, true, 'Emails sent successfully');
};
