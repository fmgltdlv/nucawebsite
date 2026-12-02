import type { Env } from '../env'
import { sendUptimeAlert } from './email'
import { getSetting, setSetting } from './site-settings'

export const UPTIME_CHECK_URL = 'https://www.nucalasvegas.com/'
const UPTIME_SETTING_KEY = 'uptime_monitor'
const FETCH_TIMEOUT_MS = 12_000

type UptimeState = {
  lastOk: boolean
}

export type UptimeCheckResult = {
  ok: boolean
  status: number | null
  detail: string
}

export async function runUptimeCheck(env: Env): Promise<UptimeCheckResult> {
  const result = await probeHomepage()
  const previous = await getSetting<UptimeState>(env.DB, UPTIME_SETTING_KEY)
  await setSetting(env.DB, UPTIME_SETTING_KEY, {
    lastOk: result.ok,
    lastStatus: result.status,
    lastCheckedAt: new Date().toISOString(),
  })

  if (!result.ok) {
    const sent = await sendUptimeAlert(
      env,
      'NUCA website is down',
      [
        `The 8-hour uptime check failed for ${UPTIME_CHECK_URL}`,
        '',
        result.detail,
        '',
        `Time (UTC): ${new Date().toISOString()}`,
      ].join('\n'),
    )
    if (!sent) console.error('Uptime alert email was not sent')
    return result
  }

  if (previous && previous.lastOk === false) {
    const sent = await sendUptimeAlert(
      env,
      'NUCA website is back up',
      [
        `The uptime check succeeded again for ${UPTIME_CHECK_URL}`,
        '',
        result.detail,
        '',
        `Time (UTC): ${new Date().toISOString()}`,
      ].join('\n'),
    )
    if (!sent) console.error('Uptime recovery email was not sent')
  }

  return result
}

async function probeHomepage(): Promise<UptimeCheckResult> {
  try {
    const response = await fetch(UPTIME_CHECK_URL, {
      method: 'GET',
      redirect: 'follow',
      headers: { 'User-Agent': 'NUCA-uptime-check/1.0' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    })
    const status = response.status
    if (status >= 200 && status < 400) {
      return { ok: true, status, detail: `HTTP ${status}` }
    }
    return { ok: false, status, detail: `HTTP ${status}` }
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    return { ok: false, status: null, detail }
  }
}
