import type { Env } from '../env'
import { getContactInfo } from './site-settings'
import { stripHeaderChars } from './security/public-forms'

async function sendPlainEmail(
  env: Env,
  opts: { to: string; subject: string; text: string; replyTo?: string },
): Promise<boolean> {
  if (!env.EMAIL) return false
  try {
    await env.EMAIL.send({
      to: opts.to,
      from: 'NUCA Website <noreply@nucalasvegas.com>',
      subject: opts.subject,
      text: opts.text,
      ...(opts.replyTo ? { replyTo: opts.replyTo } : {}),
    })
    return true
  } catch (error) {
    console.error('Email send failed', error)
    return false
  }
}

export async function sendContactMessage(
  env: Env,
  data: { name: string; email: string; message: string },
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!env.EMAIL) {
    return { ok: false, error: 'Email service is not configured.' }
  }

  const contact = await getContactInfo(env.DB)
  const name = stripHeaderChars(data.name)
  const email = stripHeaderChars(data.email)
  const sent = await sendPlainEmail(env, {
    to: contact.email,
    replyTo: email,
    subject: `Contact form: ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${data.message}`,
  })
  if (!sent) return { ok: false, error: 'Could not send your message. Please try calling the chapter.' }
  return { ok: true }
}

export async function notifyStaffOfApplication(
  env: Env,
  applicationId: string,
  summary: string,
): Promise<void> {
  const contact = await getContactInfo(env.DB)
  await sendPlainEmail(env, {
    to: contact.email,
    subject: `New membership application (${applicationId.slice(0, 8)})`,
    text: summary,
  })
}

export function uptimeAlertRecipient(env: Env): string {
  return env.UPTIME_ALERT_EMAIL?.trim() || env.ADMIN_EMAIL?.trim() || 'info@nucalasvegas.com'
}

export async function sendUptimeAlert(env: Env, subject: string, text: string): Promise<boolean> {
  return sendPlainEmail(env, { to: uptimeAlertRecipient(env), subject, text })
}
