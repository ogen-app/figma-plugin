# Figma Community listing

What to enter in Figma's publish form, in the form's order. Copy each value as
it stands. When the listing changes, change it here first, in a PR, then in
Figma (**Plugins → Manage plugins → Ogen**).

## 1. Describe your resource

**Name**

```
Ogen
```

**Tagline** (100 characters at most)

```
Send frames to your Ogen content bank or a campaign post in one click
```

**Description**

```
Ogen turns what you know into a steady week of posts. This plugin brings your Figma designs into it, so finished frames land where your posts are planned.

Send to Ogen
• Select frames and send them to your Ogen content bank, or attach them straight to a post in one of your campaigns.
• Export as PNG or JPG at 1×, 2× or 3×. Ogen writes alt text for every image.
• Images you've already sent are recognised, so Ogen doesn't save them twice.
• Frames animated with Figma Motion can go as MP4 or WebM video to a post that takes video.

Campaign boards
• Lay out a campaign's posts by date as a board of placeholders.
• Sync the board when the plan changes in Ogen, then send each frame to the post it belongs to.

Getting started
1. Run the plugin and click Connect to Ogen.
2. Approve the connection in your browser. You need an Ogen account and a workspace with a plan.
3. Select frames and click Send.

What the plugin sends
The images or videos of the frames you select, each frame's name, the file's name, and your Figma name, which labels the connection in Ogen. Nothing else leaves your file. Disconnect any time from the plugin's menu, or in Ogen under Settings → Integrations → Figma.

SVG export isn't supported.

Privacy policy: https://getogen.com/en/privacy
Terms of service: https://getogen.com/en/terms
```

**Category:** Design tools, or the closest import/export category Figma offers. Classic plugins have no tags.

## 2. Choose some images

| Field | File |
| -- | -- |
| Icon | [`assets/icon-128.png`](../../assets/icon-128.png) (128 × 128) |
| Thumbnail | [`thumbnail.png`](thumbnail.png) (1920 × 1080) |
| Carousel, in this order | [`carousel/1-connect.png`](carousel/1-connect.png), [`2-send`](carousel/2-send.png), [`3-campaign`](carousel/3-campaign.png), [`4-result`](carousel/4-result.png), [`5-video`](carousel/5-video.png), [`6-boards`](carousel/6-boards.png) |
| Playground file | None for now |

The images show the real plugin UI with a made-up workspace (Fieldnote Studio)
and made-up designs. To change them, edit `artwork/` and render them again
(see [README.md](README.md)).

## 3. Data security

Tick **I agree to share this information** and answer each question as below.
Figma reviews the answers before they show on the listing, which can take
about two weeks, so submit them with the first publish. Paste each quoted
answer into its text field as it stands.

**1. Do you host a backend service for your plugin/widget?**
Yes, and data read/derived from Figma's plugin API is sent to this backend.

Everything the plugin sends comes from the plugin API: the renders of the
selected frames (`exportAsync`: PNG or JPG, and MP4 or WebM for animated
frames), each frame's name and node id, the file name (`figma.root.name`) and
the user's display name (`figma.currentUser`, used only to label the
connection). Nothing else from the document is read or sent.

**1b. Do you have a publicly documented process for managing security
vulnerabilities in the service(s) you host?**
No. getogen.com has no security page or `/.well-known/security.txt` yet.
Publish one (how to report a vulnerability, and how fast we respond), then
answer Yes and link it.

**1c. Are you accredited to any relevant security standards (for example,
SOC 2, PCI DSS, HITRUST, ISO27001, and SSAE 18)?**
No. Railway's and Cloudflare's certifications are theirs, not Ogen's.

**2. Does your plugin/widget make network requests with services you don't
host?**
No. The plugin calls only `api.getogen.com` and Ogen's storage at
`plugin-assets.getogen.com`, a Worker on Ogen's Cloudflare account, through
short-lived signed links the API issues. It opens `app.getogen.com` in the
browser for Connect. It has no analytics. The model provider that writes alt
text is called by Ogen's backend, not by the plugin.

**3. Does your plugin/widget have user authentication?**
Yes.

**3b. Describe how you keep user credentials secure (for example, credential
storage, password constraints, verification systems, etc.)**

> The plugin never asks for or sees a password. Connect opens Ogen's approval
> page in the browser, where the user signs in to Ogen (email and password, or
> Google sign-in via OpenID Connect) and approves the connection for one
> workspace. Passwords are hashed with Argon2id (64 MiB, random 16-byte salt
> per password) and must be at least 8 characters. The plugin then receives a
> random token that is stored on our servers only as a SHA-256 hash. The token
> is scoped to one workspace and is revoked when the user disconnects in the
> plugin, revokes the connection in Ogen → Settings → Integrations → Figma, or
> is removed from the workspace.

**4. Do you store any data read or derived from Figma's plugin/widget API?**
Yes.

**4b. Please describe how and where this data is stored**

> Frames the user sends become assets in their Ogen workspace: the image or
> video files are stored in Ogen's object storage (Cloudflare R2), and the
> frame name, node id, file name and the connection label (the user's Figma
> display name) are stored in Ogen's database, hosted on Railway. All traffic
> is encrypted in transit (HTTPS). In Figma, the plugin keeps its token and
> send preferences in figma.clientStorage on the user's device, and saves a
> campaign board's layout as plugin data in that file.

**4c. Describe who can access this data and any relevant data handling
policies**

> Members of the Ogen workspace the plugin is connected to. Ogen staff access
> production data only to operate and support the service, under
> least-privilege access. Data is kept while the account is active and
> deleted or anonymised within 90 days of closing it; users can delete sent
> assets in Ogen at any time. Privacy policy: https://getogen.com/en/privacy

Figma expects data stored outside Figma to be disclosed in the privacy policy
too. Before submitting, check that the policy's list of service providers
names Cloudflare (file storage) next to Railway.

**5. How do you manage updates to your plugin/widget?**

> Every change goes through a reviewed pull request with automated type
> checks and tests. A release is a version tag: CI builds the production
> bundle, verifies it (the plugin id, only production network domains, no
> development code) and attaches it with checksums to a GitHub release. A
> maintainer tests that exact build against production, then publishes it
> from Figma with release notes. A rollback republishes a previous verified
> build.

Update these answers in the same PR as any change that widens
`networkAccess`, sends or stores new data, or changes how users sign in.

## 4. Add the final details

| Field | Value |
| -- | -- |
| Publisher | The Ogen team or organization profile, never a personal one. A public plugin can't be transferred later |
| Support contact | `hello@getogen.com` |
| Network access | Shown from `manifest.json`: `api.getogen.com`, `plugin-assets.getogen.com` |
| Contributors | The Ogen maintainers who may publish updates |
| Comments | On |
| Price | Free. A paid plugin can never be made free |
