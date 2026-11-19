"use client";

import { useState, type ChangeEvent } from "react";
import { compressImageForUpload } from "@/lib/compress-image";

// One poster image. It is compressed in the browser and uploaded straight away;
// the URL is submitted with the form as the hidden "imageUrl" input.
export function SitePopupImageField({ defaultUrl = null }: { defaultUrl?: string | null }) {
  const [url, setUrl] = useState<string | null>(defaultUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const prepared = await compressImageForUpload(file);
      const body = new FormData();
      body.append("image", prepared);

      const response = await fetch("/api/admin/site-popup/image", { method: "POST", body });
      const result = (await response.json().catch(() => null)) as
        | { url?: string; error?: string }
        | null;
      if (!response.ok || !result?.url) {
        throw new Error(result?.error ?? "Upload failed.");
      }
      setUrl(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <p className="text-sm font-medium text-[#4f5751]">Poster image</p>
      <p className="mt-1 text-xs leading-5 text-[#8a918b]">
        JPG, PNG or WebP. Upload a poster or banner; it is optimised automatically. The pop-up does not appear until an image is set.
      </p>

      {url ? (
        <div className="mt-4 overflow-hidden rounded-xl border border-[#d9d8cf] bg-[#f4f5f1]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="Current pop-up poster" className="mx-auto max-h-[360px] w-auto max-w-full object-contain" />
          <div className="flex justify-end border-t border-[#d9d8cf] bg-white px-3 py-2">
            <button
              type="button"
              onClick={() => setUrl(null)}
              className="text-sm font-medium text-[#b14d3b] hover:underline"
            >
              Remove image
            </button>
          </div>
        </div>
      ) : null}

      <input type="hidden" name="imageUrl" value={url ?? ""} />

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={uploading}
        onChange={handleSelect}
        className="mt-4 block w-full text-sm text-[#242824] file:mr-3 file:rounded-full file:border-0 file:bg-[#176b45] file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-[#125a39] disabled:opacity-50"
      />

      {uploading ? <p className="mt-2 text-xs text-[#69716b]">Optimising and uploading…</p> : null}
      {error ? <p className="mt-2 text-xs text-[#b14d3b]">{error}</p> : null}
    </div>
  );
}
