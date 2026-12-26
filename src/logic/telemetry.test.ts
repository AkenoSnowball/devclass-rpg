import { afterEach, describe, expect, it, vi } from 'vitest'
import { trackEvent, type FunnelEvent } from './telemetry'

describe('telemetry', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('envía eventos de arena y rachas a /api/track con sendBeacon', async () => {
    const sendBeacon = vi.fn((_url: string, _data?: BodyInit | null) => true)
    vi.stubGlobal('window', {})
    vi.stubGlobal('navigator', { sendBeacon })

    const events: [FunnelEvent, Record<string, string | number>][] = [
      ['find_rival', { playerHero: 'Mago', currentStreak: 2 }],
      ['overcharge_used', { outcome: 'success', skill: 'React' }],
      ['spell_used', { outcome: 'success', hero: 'Mago' }],
      ['streak_updated', { streak: 3, best: 3, won: 1, milestone: 'title' }],
    ]

    for (const [ev, meta] of events) {
      trackEvent(ev, meta)
    }

    expect(sendBeacon).toHaveBeenCalledTimes(4)
    expect(sendBeacon.mock.calls[0]?.[0]).toBe('/api/track')

    const firstBlob = sendBeacon.mock.calls[0]?.[1] as Blob
    const firstPayload = JSON.parse(await firstBlob.text())
    expect(firstPayload.event).toBe('find_rival')
    expect(firstPayload.playerHero).toBe('Mago')

    const lastBlob = sendBeacon.mock.calls[3]?.[1] as Blob
    const lastPayload = JSON.parse(await lastBlob.text())
    expect(lastPayload.event).toBe('streak_updated')
    expect(lastPayload.milestone).toBe('title')
  })
})
