// Demo server for the listing artwork: serves the built plugin UI, a harness
// that plays Figma's main thread, the demo designs and slides, and a mock of
// the plugin API at /api/plugins/figma/* with a made-up workspace. Listens on
// :9001, the origin a dev build calls.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('.', import.meta.url))
const UI = join(ROOT, '../../../dist/ui.html')
const TYPES = { '.html': 'text/html', '.png': 'image/png', '.mjs': 'text/javascript', '.js': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.css': 'text/css' }

const WS = { id: 'ws_demo', name: 'Fieldnote Studio' }
const USER = { id: 'usr_demo', name: 'Maya Chen', email: 'maya@fieldnote.studio' }

const PLATFORMS = {
  linkedin: { video: { max_duration_seconds: 600, allowed_aspect_ratios: ['16:9', '1:1', '4:5', '9:16'], max_attachments_per_post: 1 }, post_types: [{ slug: 'post', label: 'Post', rule: { allowed_kinds: ['image', 'video'], min_attachments: 0, max_attachments: 9 }, canvas: { width: 1200, height: 1200 } }] },
  instagram: {
    video: { max_duration_seconds: 90, allowed_aspect_ratios: ['9:16'], max_attachments_per_post: 1 },
    post_types: [
      { slug: 'feed', label: 'Feed post', rule: { allowed_kinds: ['image'], min_attachments: 1, max_attachments: 10 }, canvas: { width: 1080, height: 1350 } },
      { slug: 'reel', label: 'Reel', rule: { allowed_kinds: ['video'], min_attachments: 1, max_attachments: 1 }, canvas: { width: 1080, height: 1920 } },
    ],
  },
  x: { video: { max_duration_seconds: 140, allowed_aspect_ratios: ['16:9', '1:1'], max_attachments_per_post: 1 }, post_types: [{ slug: 'post', label: 'Post', rule: { allowed_kinds: ['image', 'video'], min_attachments: 0, max_attachments: 4 }, canvas: { width: 1600, height: 900 } }] },
  threads: { video: null, post_types: [{ slug: 'post', label: 'Post', rule: { allowed_kinds: ['image'], min_attachments: 0, max_attachments: 10 }, canvas: { width: 1080, height: 1350 } }] },
}
const P = {
  linkedin: { id: 'linkedin', name: 'LinkedIn' },
  instagram: { id: 'instagram', name: 'Instagram' },
  x: { id: 'x', name: 'X' },
  threads: { id: 'threads', name: 'Threads' },
}

const post = (id, title, platform, post_type, scheduled_at, status = 'draft', attachment_count = 0) => ({
  id,
  title,
  platform: P[platform],
  post_type,
  scheduled_at,
  status,
  attachment_count,
  attachable: !['scheduled', 'published', 'scheduled_for_manual_publishing'].includes(status),
})

const CAMPAIGNS = [
  {
    id: 'cmp_launch',
    name: 'Field Kit launch',
    status: 'active',
    timezone: 'Europe/Berlin',
    start_date: '2026-12-14T00:00:00Z',
    end_date: '2027-01-08T00:00:00Z',
    posts_changed_at: '2026-12-07T09:12:00Z',
    posts: [
      post('pst_1', 'Field Kit is here', 'linkedin', 'post', '2026-12-14T08:00:00Z'),
      post('pst_2', 'Launch carousel', 'instagram', 'feed', '2026-12-14T11:30:00Z'),
      post('pst_3', 'Three things we learned building it', 'x', 'post', '2026-12-15T09:00:00Z', 'ready_for_publish'),
      post('pst_4', 'Behind the scenes', 'instagram', 'reel', '2026-12-16T16:00:00Z'),
      post('pst_5', 'A note from Atelier Nord', 'linkedin', 'post', '2026-12-17T08:00:00Z', 'scheduled', 1),
      post('pst_6', 'Your questions, answered', 'threads', 'post', null),
    ],
  },
  {
    id: 'cmp_stories',
    name: 'Customer stories',
    status: 'active',
    timezone: 'Europe/Berlin',
    start_date: '2026-11-02T00:00:00Z',
    end_date: '2027-02-26T00:00:00Z',
    posts_changed_at: '2026-12-05T15:40:00Z',
    posts: [
      post('pst_11', 'How Atelier Nord plans a quarter', 'linkedin', 'post', '2026-12-10T08:00:00Z', 'published', 1),
      post('pst_12', 'Studio tour', 'instagram', 'feed', '2026-12-18T11:00:00Z'),
      post('pst_13', 'Five habits of teams that ship', 'linkedin', 'post', '2026-12-21T08:00:00Z'),
      post('pst_14', 'Quote card: Lena Park', 'x', 'post', '2026-12-22T13:00:00Z'),
    ],
  },
  {
    id: 'cmp_weekly',
    name: 'Weekly field notes',
    status: 'scheduled',
    timezone: 'Europe/Berlin',
    start_date: '2027-01-11T00:00:00Z',
    end_date: '2027-03-29T00:00:00Z',
    posts_changed_at: '2026-12-01T10:00:00Z',
    posts: [
      post('pst_21', 'Note #1: start with the brief', 'linkedin', 'post', '2027-01-11T08:00:00Z'),
      post('pst_22', 'Note #2: one idea per post', 'linkedin', 'post', '2027-01-18T08:00:00Z'),
      post('pst_23', 'Note #3: show the work', 'instagram', 'feed', '2027-01-25T11:00:00Z'),
    ],
  },
]

function api(req, res, path, body) {
  const json = (status, v) => {
    res.writeHead(status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(v))
  }
  if (req.method === 'GET' && path === '/me') {
    return json(200, {
      workspace: WS,
      user: USER,
      connection: { id: 'con_demo', label: 'Figma · Maya Chen', created_at: '2026-12-01T09:00:00Z' },
      limits: { max_image_bytes: 50 * 1024 * 1024, max_image_pixels: 100_000_000, max_video_bytes: 100_000_000 },
    })
  }
  if (req.method === 'GET' && path === '/campaigns') return json(200, { campaigns: CAMPAIGNS, platforms: PLATFORMS })
  const one = path.match(/^\/campaigns\/([^/]+)$/)
  if (req.method === 'GET' && one) {
    const c = CAMPAIGNS.find((x) => x.id === decodeURIComponent(one[1]))
    return c ? json(200, { campaign: c, platforms: PLATFORMS }) : json(404, { error: 'not found', code: 'campaign_not_found' })
  }
  if (req.method === 'POST' && path === '/images') {
    const n = Math.floor(Math.random() * 1e6)
    const postId = /name="post_id"\r\n\r\n([^\r]+)/.exec(body.toString('latin1'))?.[1]
    return setTimeout(
      () =>
        json(201, {
          asset: postId ? null : { id: `ast_${n}`, title: 'Frame', status: 'ready', url: 'https://app.getogen.com/assets' },
          attachment: postId ? { id: `att_${n}`, post_id: postId } : null,
          deduplicated: false,
          open_url: postId ? `https://app.getogen.com/posts/${postId}` : 'https://app.getogen.com/assets',
        }),
      350,
    )
  }
  const vid = path.match(/^\/posts\/([^/]+)\/videos\/(presign|finalize)$/)
  if (req.method === 'POST' && vid) {
    if (vid[2] === 'presign') return json(200, { upload_url: 'http://localhost:9001/upload/video', s3_key: 'demo/video.mp4' })
    return json(200, {
      attachment: { id: 'att_v', post_id: vid[1], duration_ms: 8000, width: 1080, height: 1920 },
      platform_validation: [],
      open_url: `https://app.getogen.com/posts/${vid[1]}`,
    })
  }
  if (req.method === 'POST' && path === '/pairings') {
    return json(201, { read_key: 'rk_demo', approve_url: 'https://app.getogen.com/integrations/figma/connect?key=demo', expires_at: '2030-01-01T00:00:00Z', poll_interval_ms: 60000 })
  }
  if (req.method === 'DELETE' && path === '/token') return json(204, null)
  return json(404, { error: 'not found' })
}

export function startServer() {
  const server = createServer(handle)
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(9001, () => resolve(server))
  })
}

async function handle(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'Authorization,Content-Type')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')
  if (req.method === 'OPTIONS') return res.writeHead(204).end()
  const chunks = []
  for await (const c of req) chunks.push(c)
  const body = Buffer.concat(chunks)
  const url = new URL(req.url, 'http://localhost:9001')
  const prefix = '/api/plugins/figma'
  if (url.pathname.startsWith(prefix)) return api(req, res, url.pathname.slice(prefix.length), body)
  if (url.pathname.startsWith('/upload/')) return res.writeHead(200).end()
  try {
    const file = url.pathname === '/ui.html' ? UI : join(ROOT, url.pathname)
    const data = await readFile(file)
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' })
    res.end(data)
  } catch {
    res.writeHead(404).end('not found')
  }
}
