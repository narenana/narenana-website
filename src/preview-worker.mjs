// Cloudflare Pages review builds only. No production reporter, D1, KV,
// scheduled jobs, authenticated dashboard, proxy or live API handlers.
import { withWebsiteReports } from './website-reports.mjs'

export default {
  fetch: withWebsiteReports(async (request, env) => {
    const response = await env.ASSETS.fetch(request)
    const headers = new Headers(response.headers)
    headers.set('X-Robots-Tag', 'noindex, nofollow')
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
  }, { previewRevision: __WEBSITE_PREVIEW_REVISION__ }),
}
