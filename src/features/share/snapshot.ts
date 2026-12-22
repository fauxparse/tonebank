import { z } from "zod";
import { song, validatePatches } from "../../shared/rig";
import type { Session } from "../patches/session";

export type Scope = "patch" | "recording";
const prefix = "share=v1.";
const maxEncoded = 16384;
const maxBytes = 65536;

const snapshot = z
  .object({
    track: song.extend({
      year: z.string().max(16),
      art: song.shape.art.transform((value) =>
        value === "/cover.jpg" || /^https:\/\/[a-z0-9.-]+\.mzstatic\.com\//i.test(value)
          ? value
          : "",
      ),
    }),
    patches: z.unknown().transform(validatePatches),
    index: z.number().int().nonnegative(),
  })
  .refine((data) => data.index < data.patches.length);

export async function shareLink(session: Session, scope: Scope) {
  const single = scope === "patch";
  const data = snapshot.parse({
    track: session.track,
    patches: single ? [session.patches[session.index]] : session.patches,
    index: single ? 0 : session.index,
  });
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  if (bytes.length > maxBytes) throw Error("Snapshot too large");
  const compressed = new Response(bytes).body!.pipeThrough(new CompressionStream("deflate"));
  const packed = new Uint8Array(await new Response(compressed).arrayBuffer());
  const encoded = btoa(String.fromCharCode(...packed))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
  if (encoded.length > maxEncoded) throw Error("Snapshot too large");
  const url = new URL(
    import.meta.env.VITE_SHARE_URL || "https://fauxpar.se/tonebank/",
    window.location.origin,
  );
  url.search = "";
  url.hash = prefix + encoded;
  return url.href;
}

export async function openSnapshot(hash: string): Promise<Session> {
  const encoded = hash.slice(prefix.length);
  if (!hash.startsWith(prefix) || encoded.length > maxEncoded || !/^[\w-]+$/.test(encoded))
    throw Error("Invalid link");
  const binary = atob(encoded.replaceAll("-", "+").replaceAll("_", "/"));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const stream = new Response(bytes).body!.pipeThrough(new DecompressionStream("deflate"));
  // Limit expanded data before parsing any untrusted JSON.
  const reader = stream.getReader();
  const buffer = new Uint8Array(maxBytes);
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (size + value.length > maxBytes) {
      await reader.cancel();
      throw Error("Snapshot too large");
    }
    buffer.set(value, size);
    size += value.length;
  }
  const json = new TextDecoder("utf-8", { fatal: true }).decode(buffer.subarray(0, size));
  return { ...snapshot.parse(JSON.parse(json)), id: crypto.randomUUID() };
}
