/**
 * POST /api/contact - form mailer (Cloudflare Pages Function + Nodemailer).
 * Sends (1) the inquiry to the team and (2) a thank-you email to the client in the visitor's
 * language (EN/FR/ES/DE/IT/NL), through Gmail SMTP.
 *
 * Settings: Cloudflare dashboard > Pages project > Settings > Variables and Secrets
 * (locally: .dev.vars, see .dev.vars.example).
 */
import { connect } from 'cloudflare:sockets';
import { Buffer } from 'node:buffer';
import { Duplex } from 'node:stream';
import nodemailer from 'nodemailer';

/**
 * A TLS connection opened with Cloudflare's own socket API, presented as the Node stream
 * Nodemailer expects (write, data/end/close/error events, setTimeout).
 */
class CloudflareSocketStream extends Duplex {
  readonly opened: Promise<unknown>;
  private readonly socket: ReturnType<typeof connect>;
  private readonly writer: WritableStreamDefaultWriter<Uint8Array>;
  private idleTimer: ReturnType<typeof setTimeout> | undefined;
  private idleMs = 0;
  private reading = false;

  constructor(hostname: string, port: number) {
    super();
    this.socket = connect({ hostname, port }, { secureTransport: 'on', allowHalfOpen: false });
    this.writer = this.socket.writable.getWriter();
    this.opened = this.socket.opened;
    // Keep a failed connection from surfacing as an unhandled rejection; callers handle it.
    this.opened.catch(() => {});
  }

  setTimeout(ms: number) {
    this.idleMs = ms;
    this.resetIdle();
    return this;
  }

  private resetIdle() {
    clearTimeout(this.idleTimer);
    if (this.idleMs > 0 && !this.destroyed) {
      this.idleTimer = setTimeout(() => this.emit('timeout'), this.idleMs);
    }
  }

  _read() {
    if (this.reading) return;
    this.reading = true;
    const reader = this.socket.readable.getReader();
    const pump = async () => {
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          this.resetIdle();
          this.push(Buffer.from(value));
        }
        this.push(null);
      } catch (error) {
        this.destroy(error as Error);
      }
    };
    void pump();
  }

  _write(chunk: Buffer, _encoding: BufferEncoding, callback: (error?: Error | null) => void) {
    this.resetIdle();
    this.writer.write(new Uint8Array(chunk)).then(() => callback(), callback);
  }

  _final(callback: (error?: Error | null) => void) {
    this.writer.close().then(() => callback(), callback);
  }

  _destroy(error: Error | null, callback: (error?: Error | null) => void) {
    clearTimeout(this.idleTimer);
    this.socket.close().catch(() => {});
    callback(error);
  }
}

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

const SITE_NAME = 'Weddings Planner Portugal';
const SITE_DOMAIN = 'weddingsplannerportugal.com';
const GOLD = '#d4af37';

interface ThankYouText {
  subject: string;
  title: string;
  hello: (name: string) => string;
  intro: string;
  next: string;
  quote: string;
}

const TEXTS: Record<'en' | 'fr' | 'es' | 'de' | 'it' | 'nl', ThankYouText> = {
  en: {
    subject: "Thank You - We've Received Your Inquiry",
    title: 'Thank You',
    hello: (name) => `Dear ${name},`,
    intro: `It was a pleasure to receive your inquiry. At ${SITE_NAME}, we specialize in crafting extraordinary stories in the most magical corners of Portugal.`,
    next: 'Our team is carefully reviewing your vision, and we will reach out to you personally within the next 24 hours to schedule a consultation.',
    quote: 'Luxury is in each detail, and magic is in the moment.',
  },
  fr: {
    subject: 'Merci - Nous avons bien reçu votre demande',
    title: 'Merci',
    hello: (name) => `Bonjour ${name},`,
    intro: `Nous avons eu le plaisir de recevoir votre demande. Chez ${SITE_NAME}, nous créons des histoires extraordinaires dans les lieux les plus magiques du Portugal.`,
    next: 'Notre équipe étudie votre projet avec attention et vous contactera personnellement sous 24 heures pour convenir d’un rendez-vous.',
    quote: 'Le luxe est dans chaque détail, la magie est dans l’instant.',
  },
  es: {
    subject: 'Gracias - Hemos recibido su solicitud',
    title: 'Gracias',
    hello: (name) => `Hola, ${name}:`,
    intro: `Ha sido un placer recibir su solicitud. En ${SITE_NAME} creamos historias extraordinarias en los rincones más mágicos de Portugal.`,
    next: 'Nuestro equipo está estudiando su proyecto con atención y se pondrá en contacto personalmente con usted en las próximas 24 horas para concertar una consulta.',
    quote: 'El lujo está en cada detalle y la magia, en el momento.',
  },
  de: {
    subject: 'Vielen Dank - Wir haben Ihre Anfrage erhalten',
    title: 'Vielen Dank',
    hello: (name) => `Guten Tag ${name},`,
    intro: `wir haben uns sehr über Ihre Anfrage gefreut. Bei ${SITE_NAME} gestalten wir außergewöhnliche Geschichten an den magischsten Orten Portugals.`,
    next: 'Unser Team sieht sich Ihre Wünsche sorgfältig an und meldet sich innerhalb von 24 Stunden persönlich bei Ihnen, um ein Beratungsgespräch zu vereinbaren.',
    quote: 'Luxus steckt in jedem Detail, Magie liegt im Augenblick.',
  },
  it: {
    subject: 'Grazie - Abbiamo ricevuto la tua richiesta',
    title: 'Grazie',
    hello: (name) => `Ciao ${name},`,
    intro: `È stato un piacere ricevere la tua richiesta. ${SITE_NAME} crea storie straordinarie negli angoli più magici del Portogallo.`,
    next: 'Il nostro team sta esaminando con cura il tuo progetto e ti contatterà personalmente entro 24 ore per fissare una consulenza.',
    quote: 'Il lusso è in ogni dettaglio, la magia è nel momento.',
  },
  nl: {
    subject: 'Bedankt - Wij hebben uw aanvraag ontvangen',
    title: 'Bedankt',
    hello: (name) => `Beste ${name},`,
    intro: `Wat fijn dat wij uw aanvraag mochten ontvangen. Bij ${SITE_NAME} creëren wij buitengewone verhalen op de meest magische plekken van Portugal.`,
    next: 'Ons team bekijkt uw wensen met zorg en neemt binnen 24 uur persoonlijk contact met u op om een gesprek in te plannen.',
    quote: 'Luxe zit in elk detail, magie zit in het moment.',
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

  // Implicit TLS only (port 465): the connection is encrypted from the start by Cloudflare.
  const host = env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
    // Nodemailer's own networking does not work on Cloudflare (its DNS lookup drops every
    // address, and node:tls never connects), so it gets a socket from Cloudflare's own API.
    getSocket: (_options: unknown, callback: (err: Error | null, socketOptions?: object) => void) => {
      let socket: CloudflareSocketStream;
      try {
        socket = new CloudflareSocketStream(host, port);
      } catch (error) {
        callback(error as Error);
        return;
      }
      socket.opened.then(
        () => callback(null, { connection: socket, secured: true }),
        (error: Error) => {
          socket.destroy();
          callback(error);
        },
      );
    },
  });

  const from = { name: SITE_NAME, address: env.FROM_EMAIL?.trim() || user };
  const adminEmail = env.ADMIN_EMAIL?.trim() || user;

  // The logo is linked from the website, not attached: attached (cid) images show up as a
  // downloadable file in Gmail and are not displayed by some webmail clients.
  const logo = `<img src="https://www.${SITE_DOMAIN}/email-logo.png" width="140" alt="${SITE_NAME}" style="display:block;margin:0 auto;border:0;width:140px;max-width:140px;height:auto;">`;

  // 1. Inquiry to the team
  try {
    await transporter.sendMail({
      from,
      to: adminEmail,
      replyTo: { name, address: email },
      subject: `PRIVATE INQUIRY: ${name} - ${service}`,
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
  const code = line('language').toLowerCase().slice(0, 2);
  const lang = (code in TEXTS ? code : 'en') as keyof typeof TEXTS;
  const t = TEXTS[lang];
  waitUntil(
    transporter
      .sendMail({
        from,
        to: { name, address: email },
        replyTo: from,
        subject: t.subject,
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
