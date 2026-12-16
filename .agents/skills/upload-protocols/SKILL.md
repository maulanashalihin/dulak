---
name: upload-protocols
description: Upload protocols in Dulak, multipart up to 100MB (Bun.Image to WebP) for avatars and tus v1 resumable uploads for larger files. Use when implementing file uploads, resizing/re-encoding images, or tus endpoints.
---

# Upload protocols: multipart ≤100MB + Bun.Image, tus >100MB

The Dulak boilerplate has two different upload protocols for two different use cases.

## 1. Regular upload (multipart/form-data) — file ≤ 100MB

**Route:** `POST /profile/avatar` in `src/server/routes/profile.routes.ts`

**Flow:**

1. Client sends `FormData` with an `avatar` field (via `XMLHttpRequest` for a progress bar)
2. Server parses `c.req.formData()` → gets a `Blob` (not a `File` — Hono returns Blob)
3. Validate: type check (PNG/JPEG/GIF/WebP), 10MB cap
4. Read `Blob.arrayBuffer()` → pass bytes ke `new Image(bytes, { maxPixels, autoOrient })`
5. `Bun.Image` decode → `.resize(256, 256, { fit: "inside" })` → `.webp({ quality: 80 })` → `.bytes()`
6. Store via `writeBytes(id, out)` + `insertUpload.run(...)` with metadata `filetype: "image/webp"`
7. `updateUserAvatar.run(/uploads/${id}, user.id)`
8. Served from `GET /uploads/<id>` as `image/webp`

**Key gotchas:**

- `import { Image } from "bun"` — not the global `Bun.Image` (undefined in server context)
- `file instanceof Blob` — not `instanceof File` (Hono returns Blob)
- Avatars are always raster WebP — SVG is rejected at the type check (stored-XSS guard)

## 2. tus protocol v1 — file > 100MB

**Route:** `/uploads/*` di `src/server/routes/uploads.routes.ts`

**Extensions:** creation, creation-with-upload, termination, expiration, checksum

**Files:**

- `tus-protocol.ts` — constants, header helpers, metadata parser, checksum verifier
- `tus-storage.ts` — on-disk storage (`appendBytes`, `writeBytes`, `readBytes`, `fileSize`, `removeFile`)
- `uploads.routes.ts` — all tus handlers inline (POST/HEAD/PATCH/DELETE/GET)

**State:** SQLite `uploads` table (id, upload_length, offset, metadata, user_id, path, expires_at)

**Auth:** Session cookie resolved inside handlers (not via Hono middleware)

## When to use which

- Avatar/profile images → multipart + Bun.Image (always ≤ 100MB, need resize/re-encode)
- Large file uploads (> 100MB) → tus (resumable, chunked, reliable on bad connections)

## How to replicate: multipart image upload in a new route

To add an image upload in a new route (e.g. product image, cover photo):

### Server (route file)

```ts
import { Image } from "bun"; // REQUIRED import, not the global Bun.Image
import { generateUploadId } from "../tus-protocol";
import { uploadPath, writeBytes } from "../tus-storage";
import { insertUpload } from "../db";

// Inside the route handler:
const form = await c.req.formData();
const file = form.get("fieldName"); // field name matching your route
if (!(file instanceof Blob)) return new Response("No file", { status: 422 });

// 1. Validate type + size
const ALLOWED = ["image/png", "image/jpeg", "image/gif", "image/webp"];
if (!ALLOWED.includes(file.type)) return new Response("Invalid type", { status: 422 });
if (file.size > 10 * 1024 * 1024) return new Response("Too large", { status: 413 });

// 2. Decode → resize → re-encode via Bun.Image
const bytes = new Uint8Array(await file.arrayBuffer());
const out = await new Image(bytes, { maxPixels: 4096*4096, autoOrient: true })
  .resize(WIDTH, HEIGHT, { fit: "inside" })
  .webp({ quality: 80 })
  .bytes();

// 3. Store + link
const id = generateUploadId();
await writeBytes(id, out);
insertUpload.run(id, out.byteLength, JSON.stringify({ filetype: "image/webp" }), userId, uploadPath(id), null);
// Update your table with /uploads/${id}
```

### Client (Svelte component)

```svelte
<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden onchange={onFile} bind:this={inputRef} />
<button onclick={() => inputRef?.click()}>Upload</button>

<script>
  function onFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const fd = new FormData()
    fd.append('fieldName', file)
    const xhr = new XMLHttpRequest()
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) progress = Math.round((ev.loaded / ev.total) * 100)
    }
    xhr.onload = () => { if (xhr.status === 204) router.reload() }
    xhr.open('POST', '/your-route')
    xhr.send(fd)
  }
</script>
```

### Checklist

- [ ] `import { Image } from "bun"` (not the global `Bun.Image`)
- [ ] `file instanceof Blob` (not `File` — Hono returns Blob)
- [ ] Validate type before decode (SVG guard)
- [ ] Validate size before decode (10MB cap)
- [ ] `await file.arrayBuffer()` before passing to `new Image()`
- [ ] `writeBytes` + `insertUpload` to store
- [ ] Serve from `/uploads/<id>` (`GET /uploads/:id` already exists)

## How to replicate: tus upload for large files

The tus protocol is already self-contained in `tus-protocol.ts` + `tus-storage.ts` + `uploads.routes.ts`. For a new project:

1. Copy those three files
2. Copy the `uploads` table migration
3. Copy `insertUpload`, `findUpload`, `advanceOffset`, `deleteUpload`, `listExpired` from `db.ts`
4. Mount `uploadsRoutes()` in `app.ts`
5. Set `UPLOAD_DIR`, `TUS_MAX_SIZE`, `TUS_EXPIRATION_SECONDS` in env

No modification needed — the tus handler is framework-agnostic (Request/Response only).

## Related

