import nodemailer, { type Transporter } from 'nodemailer';

interface LeadNotification {
  id: string;
  name: string;
  company: string;
  email: string;
  requestType: string;
  language: string;
}

export type NotificationStatus = 'sent' | 'not_configured' | 'failed';

const smtpHost = process.env.SMTP_HOST;
const smtpUser = process.env.SMTP_USER;
const smtpPassword = process.env.SMTP_PASSWORD;
const smtpFrom = process.env.SMTP_FROM;
const notificationEmail = process.env.LEAD_NOTIFICATION_EMAIL;
const smtpRequiredValues = [smtpHost, smtpUser, smtpPassword, smtpFrom, notificationEmail];
const smtpConfigured = smtpRequiredValues.every((value) => Boolean(value));
const smtpPartiallyConfigured = smtpRequiredValues.some((value) => Boolean(value)) && !smtpConfigured;

if (smtpPartiallyConfigured) {
  throw new Error('SMTP settings are incomplete. Configure all SMTP variables or leave them blank.');
}

let transporter: Transporter | undefined;

if (smtpConfigured && smtpHost && smtpUser && smtpPassword && smtpFrom && notificationEmail) {
  transporter = nodemailer.createTransport({
    host: smtpHost,
    port: Number.parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    requireTLS: true,
    auth: { user: smtpUser, pass: smtpPassword },
  });
}

export async function notifyNewLead(lead: LeadNotification): Promise<NotificationStatus> {
  if (!transporter) return 'not_configured';

  try {
    await transporter.sendMail({
      from: smtpFrom,
      to: notificationEmail,
      subject: `New CovarAI website lead #${lead.id}`,
      text: [
        `Name: ${lead.name}`,
        `Company: ${lead.company}`,
        `Email: ${lead.email}`,
        `Request: ${lead.requestType}`,
        `Language: ${lead.language}`,
      ].join('\n'),
    });
    return 'sent';
  } catch (error) {
    console.error(`Lead notification failed for lead ${lead.id}:`, error);
    return 'failed';
  }
}
