import { track } from '@vercel/analytics'

export type FunnelEvent =
  | 'share_image'
  | 'download_image'
  | 'share_link'
  | 'share_linkedin'
  | 'create_mine'
  | 'quiz_passed'
  | 'quiz_failed'
  | 'duel_started'
  | 'duel_finished'
  | 'find_rival'
  | 'overcharge_used'
  | 'spell_used'
  | 'streak_updated'
  | 'tutorial_opened'
  | 'tutorial_sample_applied'

export function trackEvent(event: FunnelEvent, meta?: Record<string, string | number>) {
  if (typeof window === 'undefined') return
  const payload = JSON.stringify({ event, ...meta, ts: Date.now() })
  try {
    track(event, meta)
  } catch {
    /* ignorar en entornos sin Vercel Analytics */
  }
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/track', new Blob([payload], { type: 'application/json' }))
    } else {
      fetch('/api/track', { method: 'POST', body: payload, headers: { 'Content-Type': 'application/json' }, keepalive: true })
    }
  } catch {
    /* ignorar fallos de red */
  }
}
