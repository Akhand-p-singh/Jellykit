import { zipSync } from "fflate";

export async function zipBlobs(entries: { name: string; blob: Blob }[]) {
  const files: Record<string, Uint8Array> = {};
  for (const e of entries) files[e.name] = new Uint8Array(await e.blob.arrayBuffer());
  return new Blob([zipSync(files, { level: 0 }) as unknown as BlobPart], { type: "application/zip" });
}
