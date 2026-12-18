import "server-only";
import crypto from "node:crypto";
import sharp from "sharp";
import { createClient } from "@supabase/supabase-js";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const BUCKET = "products";

function storage() {
  return createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } }
  ).storage.from(BUCKET);
}

// Returns { ok: true, url } (url is null when no file was chosen)
// or { ok: false, error }.
export async function uploadProductImage(file) {
  if (!file || typeof file === "string" || file.size === 0) {
    return { ok: true, url: null };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: "The photo is too big (maximum 5 MB)." };
  }

  const input = Buffer.from(await file.arrayBuffer());

  // Re-encoding with sharp proves it is a real image and removes
  // anything hidden inside the original file.
  let output;
  try {
    output = await sharp(input)
      .rotate()
      .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return { ok: false, error: "This file is not a valid image." };
  }

  const key = `${crypto.randomUUID()}.webp`; // random name, never the original
  const { error } = await storage().upload(key, output, {
    contentType: "image/webp",
    upsert: false,
  });
     if (error) {
    console.error("Supabase upload error:", error.message);
    return { ok: false, error: "Upload failed. Please try again." };
  }
  const { data } = storage().getPublicUrl(key);
  return { ok: true, url: data.publicUrl };
}
export async function removeProductImage(url) {
  if (!url) return;
  const marker = `/object/public/${BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return;
  const key = url.slice(index + marker.length);
  await storage().remove([key]);
}