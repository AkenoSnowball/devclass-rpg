export default {
  async fetch(request: Request) {
    if (request.method !== 'POST') return new Response(null, { status: 405 })
    try {
      const body = await request.json()
      console.log(JSON.stringify({ type: 'funnel_event', ...body }))
    } catch {
      /* ignorar payload malformado */
    }
    return new Response(null, { status: 204 })
  },
}
