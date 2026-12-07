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

Fill in the security disclosure form. Its review can take about two weeks, so
submit it with the first publish.

- **Data sent:** renders of the selected frames (PNG or JPG, and MP4 or WebM
  for animated frames), the frame name and node id, the Figma file name, and
  the user's Figma display name, used only to label the connection.
  Nothing else from the document is read or sent.
- **Destinations:** only Ogen: the API at `api.getogen.com`, and Ogen storage
  at `plugin-assets.getogen.com` through short-lived signed links the API
  issues. No third parties, no analytics.
- **Authentication:** a one-time pairing in the browser gives the plugin a
  revocable token scoped to one Ogen workspace. The server stores only a hash
  of it. The token can upload images and videos, list campaigns with post
  titles and dates, and fetch a post's images for a campaign board. It never
  reads post text.
- **Local storage:** the token and send preferences stay in
  `figma.clientStorage` on the user's device. A campaign board's layout is
  saved as plugin data in that Figma file.
- **Figma permissions:** `currentuser`, used only for the connection label.
- **Revoking access:** Disconnect in the plugin, or revoke the connection in
  Ogen → Settings → Integrations → Figma.
- **Subprocessors:** Cloudflare (R2 storage and the Worker that serves
  `plugin-assets.getogen.com`) and the model provider that writes alt text.

Update these answers in the same PR as any change that widens
`networkAccess` or sends new data.

## 4. Add the final details

| Field | Value |
| -- | -- |
| Publisher | The Ogen team or organization profile, never a personal one. A public plugin can't be transferred later |
| Support contact | `hello@getogen.com` |
| Network access | Shown from `manifest.json`: `api.getogen.com`, `plugin-assets.getogen.com` |
| Contributors | The Ogen maintainers who may publish updates |
| Comments | On |
| Price | Free. A paid plugin can never be made free |
