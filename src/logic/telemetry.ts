export type FunnelEvent = 'share_image' | 'download_image' | 'share_link' | 'share_linkedin' | 'create_mine' | 'quiz_passed' | 'quiz_failed' | 'duel_started' | 'duel_finished'

export function trackEvent(event: FunnelEvent, meta?: Record<string, string | number>) {
  if (typeof window === 'undefined') return
  const payload = JSON.stringify({ event, ...meta, ts: Date.now() })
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
