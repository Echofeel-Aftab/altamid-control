import nodemailer from 'nodemailer';
import { ControlError } from './errors';

export interface Mailbox {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

export interface LicenseKeyMailInput {
  toName: string;
  companyName: string;
  productName: string;
  planName: string;
  bindingHost: string;
  licenseKey: string;
  supportEmail: string;
  website: string;
  fromBrand: string;
}

export async function sendMail(
  to: string,
  subject: string,
  text: string,
  mailbox?: Mailbox | null,
  html?: string,
): Promise<void> {
  const chosen: Mailbox | null = mailbox === undefined ? envMailbox() : mailbox;
  if (!chosen || !chosen.user || !chosen.pass) {
    throw new ControlError(400, 'mail_unavailable', 'Email is not set up yet. Add an SMTP account in Settings → Email.');
  }
  const transport = nodemailer.createTransport({
    host: chosen.host,
    port: chosen.port,
    secure: chosen.secure,
    auth: { user: chosen.user, pass: chosen.pass },
  });
  try {
    await transport.sendMail({
      from: chosen.from || chosen.user,
      to,
      subject,
      text,
      ...(html ? { html } : {}),
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : '';
    if (mailbox) {
      if (/auth|535|534|invalid login/i.test(detail)) {
        throw new ControlError(400, 'mail_unavailable', 'The host rejected that username or app password.');
      }
      throw new ControlError(400, 'mail_unavailable', 'Could not reach that SMTP account. Check the host, port, and encryption.');
    }
    throw new ControlError(400, 'mail_unavailable', 'The message could not be emailed. Check SMTP settings.');
  }
}

/** Branded navy/gold license-key notice for customers. */
export function licenseKeyMail(input: LicenseKeyMailInput): { subject: string; text: string; html: string } {
  const brand = input.fromBrand || 'Altamid Solutions';
  const greet = input.toName ? `Hello ${input.toName},` : 'Hello,';
  const hostLine = input.bindingHost
    ? `This key is for installs bound to ${input.bindingHost}.`
    : 'Activate this key in your product under Settings → Licence.';
  const support = input.supportEmail || 'altamidsolutions@gmail.com';
  const subject = `Your ${input.productName} license key`;
  const text = [
    greet,
    '',
    `Here is the license key for ${input.companyName || 'your organisation'} — ${input.productName}${input.planName ? ` (${input.planName})` : ''}.`,
    '',
    input.licenseKey,
    '',
    hostLine,
    '',
    'Paste the key exactly as shown. For security, Control does not store the full key again — keep this email safe.',
    '',
    `Need help? Reply to this message or write to ${support}.`,
    '',
    `— ${brand}`,
    input.website || 'https://altamidsolutions.com',
  ].join('\n');

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#f4f6f9;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">Your Altamid license key is ready.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;"><tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:14px;box-shadow:0 10px 30px rgba(15,27,45,0.08);font-family:Segoe UI,Helvetica,Arial,sans-serif;">
<tr><td style="background:#103860;padding:26px 32px;border-radius:14px 14px 0 0;">
  <div style="font:700 18px/1.3 Segoe UI,Arial,sans-serif;color:#ffffff;">${escapeHtml(brand)}</div>
  <div style="margin-top:4px;font:500 12.5px/1.45 Segoe UI,Arial,sans-serif;color:rgba(255,255,255,0.82);">License key</div>
</td></tr>
<tr><td style="height:4px;line-height:4px;font-size:0;background:#e8c85c;">&nbsp;</td></tr>
<tr><td style="padding:30px 32px 8px;">
  <h1 style="margin:0 0 18px;font-size:22px;line-height:1.3;font-weight:700;color:#0f1b2d;">Your ${escapeHtml(input.productName)} key</h1>
  <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#334155;">${escapeHtml(greet)}</p>
  <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#334155;">
    Here is the license key for <strong style="color:#103860;">${escapeHtml(input.companyName || 'your organisation')}</strong>
    ${input.planName ? ` — plan <strong>${escapeHtml(input.planName)}</strong>` : ''}.
  </p>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;"><tr>
    <td style="background:#0f1b2d;border-radius:10px;padding:18px 20px;font:600 15px/1.5 Consolas,Menlo,monospace;color:#e8c85c;word-break:break-all;">
      ${escapeHtml(input.licenseKey)}
    </td>
  </tr></table>
  <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#334155;">${escapeHtml(hostLine)}</p>
  <ol style="margin:0 0 14px;padding-left:22px;font-size:15px;line-height:1.65;color:#334155;">
    <li>Open your product → Settings → Licence (or Activation).</li>
    <li>Paste the key exactly as shown above.</li>
    <li>Save — the install will check in and unlock.</li>
  </ol>
  <p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#64748b;">For security this full key is not stored again. Keep this email safe or copy the key into your password manager.</p>
</td></tr>
<tr><td style="padding:10px 32px 28px;font-size:15px;line-height:1.6;color:#334155;">
  Need help? Write to <a href="mailto:${escapeHtml(support)}" style="color:#103860;text-decoration:underline;">${escapeHtml(support)}</a>.
</td></tr>
<tr><td style="padding:18px 32px 24px;border-top:1px solid #eef2f6;font-size:12px;line-height:1.6;color:#64748b;">
  Sent by ${escapeHtml(brand)}
  ${input.website ? `<br><a href="${escapeHtml(input.website)}" style="color:#64748b;">${escapeHtml(input.website.replace(/^https?:\/\//, ''))}</a>` : ''}
</td></tr>
</table>
<p style="margin:16px 0 0;font:12px Segoe UI,Arial,sans-serif;color:#94a3b8;">Altamid Control · license notice</p>
</td></tr></table>
</body></html>`;

  return { subject, text, html };
}

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function envMailbox(): Mailbox | null {
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';
  if (!user || !pass) return null;
  return {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user,
    pass,
    from: process.env.MAIL_FROM || user,
  };
}
