"use client";

import { useState, type ChangeEvent } from "react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { compressImageForUpload } from "@/lib/compress-image";
import {
  MAX_GALLERY_ITEMS,
  parseYouTubeId,
  youtubeThumbnail,
  type GalleryKind,
} from "@/lib/gallery";

type DraftItem = {
  localId: string;
  kind: GalleryKind;
  imageUrl?: string;
  youtubeUrl?: string;
  youtubeId?: string;
  captionEn: string;
  captionBn: string;
};

type Defaults = {
  titleEn?: string;
  titleBn?: string;
  summaryEn?: string | null;
  summaryBn?: string | null;
  sortOrder?: number;
  isPublished?: boolean;
  items?: Array<{
    kind: GalleryKind;
    imageUrl: string | null;
    youtubeId: string | null;
    captionEn: string | null;
    captionBn: string | null;
  }>;
};

const KIND_LABEL: Record<GalleryKind, string> = {
  PHOTO: "Photo",
  VIDEO: "YouTube video",
  BANNER: "Banner",
};

let counter = 0;
const nextId = () => `draft-${Date.now()}-${counter++}`;

export function GalleryForm({
  action,
  defaults = {},
}: {
  action: (data: FormData) => void | Promise<void>;
  defaults?: Defaults;
}) {
  const [items, setItems] = useState<DraftItem[]>(() =>
    (defaults.items ?? []).map((item) => ({
      localId: nextId(),
      kind: item.kind,
      imageUrl: item.imageUrl ?? undefined,
      youtubeId: item.youtubeId ?? undefined,
      captionEn: item.captionEn ?? "",
      captionBn: item.captionBn ?? "",
    })),
  );
  const [uploading, setUploading] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const canAdd = items.length < MAX_GALLERY_ITEMS;

  function update(localId: string, patch: Partial<DraftItem>) {
    setItems((current) =>
      current.map((item) =>
        item.localId === localId ? { ...item, ...patch } : item,
      ),
    );
  }

  function move(index: number, direction: -1 | 1) {
    setItems((current) => {
      const target = index + direction;
      const from = current[index];
      const to = current[target];
      if (!from || !to) return current;
      const next = [...current];
      next[index] = to;
      next[target] = from;
      return next;
    });
  }

  function remove(localId: string) {
    setItems((current) => current.filter((item) => item.localId !== localId));
  }

  async function handleImages(
    event: ChangeEvent<HTMLInputElement>,
    kind: "PHOTO" | "BANNER",
  ) {
    const files: File[] = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    if (items.length + files.length > MAX_GALLERY_ITEMS) {
      setError(`A gallery can hold up to ${MAX_GALLERY_ITEMS} items.`);
      return;
    }

    setError(null);
    setUploading(true);
    try {
      for (const file of files) {
        const prepared = await compressImageForUpload(file);
        const body = new FormData();
        body.append("image", prepared);
        const response = await fetch("/api/admin/galleries/images", {
          method: "POST",
          body,
        });
        const result = (await response.json().catch(() => null)) as {
          url?: string;
          error?: string;
        } | null;
        if (!response.ok || !result?.url)
          throw new Error(result?.error ?? "Upload failed.");
        const url = result.url;
        setItems((current) => [
          ...current,
          {
            localId: nextId(),
            kind,
            imageUrl: url,
            captionEn: "",
            captionBn: "",
          },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function addVideo() {
    const id = parseYouTubeId(videoUrl);
    if (!id) {
      setError(
        "Paste a valid YouTube link, for example https://youtu.be/VIDEO_ID.",
      );
      return;
    }
    if (!canAdd) {
      setError(`A gallery can hold up to ${MAX_GALLERY_ITEMS} items.`);
      return;
    }
    setError(null);
    setItems((current) => [
      ...current,
      {
        localId: nextId(),
        kind: "VIDEO",
        youtubeUrl: videoUrl.trim(),
        youtubeId: id,
        captionEn: "",
        captionBn: "",
      },
    ]);
    setVideoUrl("");
  }

  const serialised = JSON.stringify(
    items.map(({ kind, imageUrl, youtubeId, captionEn, captionBn }) => ({
      kind,
      imageUrl: kind === "VIDEO" ? null : (imageUrl ?? null),
      youtubeUrl:
        kind === "VIDEO" && youtubeId
          ? `https://www.youtube.com/watch?v=${youtubeId}`
          : null,
      captionEn,
      captionBn,
    })),
  );

  return (
    <form action={action} className="max-w-5xl space-y-6">
      <section className="border border-border bg-white p-5 sm:p-7">
        <p className="text-[12px] font-semibold uppercase tracking-[.18em] text-primary">
          01 · Gallery details
        </p>
        <h2 className="mt-2 font-heading text-xl text-ink">
          Name the collection
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-ink">
            Title (English)
            <input
              name="titleEn"
              required
              maxLength={180}
              defaultValue={defaults.titleEn ?? ""}
              className="mt-2 w-full border border-border px-3 py-2.5 text-sm"
            />
          </label>
          <label className="block text-sm font-medium text-ink">
            Title (বাংলা)
            <input
              name="titleBn"
              required
              maxLength={180}
              defaultValue={defaults.titleBn ?? ""}
              className="mt-2 w-full border border-border px-3 py-2.5 font-bangla text-sm"
            />
          </label>
          <label className="block text-sm font-medium text-ink">
            Short summary (English)
            <textarea
              name="summaryEn"
              rows={3}
              maxLength={600}
              defaultValue={defaults.summaryEn ?? ""}
              className="mt-2 w-full border border-border px-3 py-2.5 text-sm leading-6"
            />
          </label>
          <label className="block text-sm font-medium text-ink">
            Short summary (বাংলা)
            <textarea
              name="summaryBn"
              rows={3}
              maxLength={600}
              defaultValue={defaults.summaryBn ?? ""}
              className="mt-2 w-full border border-border px-3 py-2.5 font-bangla text-sm leading-6"
            />
          </label>
        </div>
        <div className="mt-5 flex flex-wrap items-end gap-6">
          <label className="block text-sm font-medium text-ink">
            Display order
            <input
              type="number"
              name="sortOrder"
              defaultValue={defaults.sortOrder ?? 0}
              className="mt-2 w-28 border border-border px-3 py-2.5 text-sm"
            />
          </label>
          <label className="flex items-center gap-2 pb-3 text-sm text-ink">
            <input
              type="checkbox"
              name="isPublished"
              defaultChecked={defaults.isPublished ?? false}
            />{" "}
            Published on website
          </label>
        </div>
      </section>

      <section className="border border-border bg-white p-5 sm:p-7">
        <p className="text-[12px] font-semibold uppercase tracking-[.18em] text-primary">
          02 · Media
        </p>
        <h2 className="mt-2 font-heading text-xl text-ink">
          Photos, banners and videos
        </h2>
        <p className="mt-1 text-sm leading-6 text-ink-muted">
          Photos and banners are optimised in your browser and stored on the
          server. Videos are added by pasting a YouTube link; the video plays on
          the website without being re-hosted.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <label className="block rounded-md border border-dashed border-border p-4 text-sm font-medium text-ink">
            Add photos
            <span className="mt-1 block text-xs font-normal text-ink-muted">
              JPG, PNG or WebP · multiple allowed
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={uploading || !canAdd}
              onChange={(event) => handleImages(event, "PHOTO")}
              className="mt-3 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-white disabled:opacity-50"
            />
          </label>
          <label className="block rounded-md border border-dashed border-border p-4 text-sm font-medium text-ink">
            Add banners
            <span className="mt-1 block text-xs font-normal text-ink-muted">
              Wide images work best (about 21:9)
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={uploading || !canAdd}
              onChange={(event) => handleImages(event, "BANNER")}
              className="mt-3 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-white disabled:opacity-50"
            />
          </label>
          <div className="rounded-md border border-dashed border-border p-4">
            <p className="text-sm font-medium text-ink">Add a YouTube video</p>
            <div className="mt-3 flex gap-2">
              <input
                type="url"
                value={videoUrl}
                onChange={(event) => setVideoUrl(event.target.value)}
                placeholder="https://youtu.be/…"
                className="min-w-0 flex-1 border border-border px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={addVideo}
                disabled={!videoUrl.trim()}
                className="border border-primary px-3 text-sm font-medium text-primary hover:bg-primary/5 disabled:opacity-40"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        {uploading ? (
          <p className="mt-3 text-xs text-ink-muted">
            Optimising and uploading…
          </p>
        ) : null}
        {error ? <p className="mt-3 text-sm text-brick">{error}</p> : null}

        {items.length === 0 ? (
          <p className="mt-6 border border-dashed border-border p-8 text-center text-sm text-ink-muted">
            This gallery is empty. Add photos, banners or videos above.
          </p>
        ) : (
          <ol className="mt-6 grid gap-4 sm:grid-cols-2">
            {items.map((item, index) => {
              const preview =
                item.kind === "VIDEO" && item.youtubeId
                  ? youtubeThumbnail(item.youtubeId)
                  : item.imageUrl;
              return (
                <li
                  key={item.localId}
                  className="overflow-hidden rounded-lg border border-border bg-[#fbfbf7]"
                >
                  <div
                    className={`relative bg-[#e4e8e2] ${item.kind === "BANNER" ? "aspect-[21/9]" : "aspect-[4/3]"}`}
                  >
                    {preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={preview}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                    <span className="absolute left-2 top-2 rounded bg-white/95 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[.12em] text-primary">
                      {KIND_LABEL[item.kind]}
                    </span>
                  </div>
                  <div className="space-y-2 p-3">
                    <input
                      value={item.captionEn}
                      onChange={(event) =>
                        update(item.localId, { captionEn: event.target.value })
                      }
                      placeholder="Caption (English)"
                      maxLength={300}
                      className="w-full border border-border px-2.5 py-2 text-sm"
                    />
                    <input
                      value={item.captionBn}
                      onChange={(event) =>
                        update(item.localId, { captionBn: event.target.value })
                      }
                      placeholder="ক্যাপশন (বাংলা)"
                      maxLength={300}
                      className="w-full border border-border px-2.5 py-2 font-bangla text-sm"
                    />
                    <div className="flex items-center justify-between pt-1 text-sm">
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => move(index, -1)}
                          disabled={index === 0}
                          className="text-ink-muted hover:text-primary disabled:opacity-30"
                        >
                          ↑ Up
                        </button>
                        <button
                          type="button"
                          onClick={() => move(index, 1)}
                          disabled={index === items.length - 1}
                          className="text-ink-muted hover:text-primary disabled:opacity-30"
                        >
                          ↓ Down
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(item.localId)}
                        className="text-brick hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        <p className="mt-4 text-xs text-ink-muted">
          {items.length} of {MAX_GALLERY_ITEMS} items
        </p>
      </section>

      <input type="hidden" name="items" value={serialised} />
      <SubmitButton label="Save gallery" pendingLabel="Saving gallery…" />
    </form>
  );
}
