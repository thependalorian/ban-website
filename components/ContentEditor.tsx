"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RichTextEditor } from "./RichTextEditor";
import { MediaPicker, type PickedMedia } from "./MediaPicker";
import { Icon } from "./Icon";
import { slugify } from "@/lib/slugify";

export type ContentMeta = {
  where?: string;
  kind?: string;
  location?: string;
  jobType?: string;
  applyUrl?: string;
  timing?: "upcoming" | "past";
};

export type ContentDraft = {
  id?: string;
  type: string;
  title: string;
  slug: string;
  summary: string;
  body: string;
  author: string;
  published: string;
  isPublished: boolean;
  cover?: PickedMedia | null;
  meta?: ContentMeta;
};

const TYPES = ["news", "press", "publication", "webinar", "event", "policy", "opportunity"];

export function ContentEditor({ initial }: { initial: ContentDraft }) {
  const router = useRouter();
  const editing = !!initial.id;
  const [form, setForm] = useState<ContentDraft>(initial);
  const [slugTouched, setSlugTouched] = useState(editing || !!initial.slug);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof ContentDraft>(k: K, v: ContentDraft[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function setMeta<K extends keyof ContentMeta>(k: K, v: string) {
    setForm((f) => ({ ...f, meta: { ...f.meta, [k]: v } }));
  }

  function onTitleChange(title: string) {
    setForm((f) => ({
      ...f,
      title,
      slug: !editing && !slugTouched ? slugify(title).slice(0, 200) : f.slug,
    }));
  }

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const payload = {
        type: form.type,
        title: form.title,
        slug: form.slug || undefined,
        summary: form.summary,
        body: form.body,
        author: form.author,
        published: form.published,
        isPublished: form.isPublished,
        coverMediaId: form.cover?.id ?? null,
        meta: form.meta ?? null,
      };
      const res = await fetch(editing ? `/api/admin/content/${form.id}` : "/api/admin/content", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Save failed.");
      router.push("/admin/content");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {/* Main column */}
      <div className="grid gap-5">
        {error && (
          <div role="alert" className="alert alert-error text-sm">
            <span>{error}</span>
          </div>
        )}
        <label className="grid gap-1.5">
          <span className="text-sm font-medium">Title</span>
          <input
            className="input input-bordered input-lg"
            value={form.title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Headline"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium">Summary</span>
          <textarea
            className="textarea textarea-bordered"
            rows={2}
            value={form.summary}
            onChange={(e) => set("summary", e.target.value)}
            placeholder="One or two sentences shown in listings."
          />
        </label>
        <div className="grid gap-1.5">
          <span className="text-sm font-medium">Body</span>
          <RichTextEditor value={form.body} onChange={(html) => set("body", html)} />
        </div>
      </div>

      {/* Sidebar */}
      <div className="grid h-fit gap-5 rounded-box border border-base-300 bg-base-100 p-5">
        <div className="flex gap-2">
          <button type="button" className="btn btn-primary flex-1" onClick={save} disabled={busy || !form.title.trim()}>
            {busy ? <span className="loading loading-spinner loading-sm" /> : <Icon name="check" size={16} weight="bold" />}
            {editing ? "Save changes" : "Publish"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => router.push("/admin/content")}>
            Cancel
          </button>
        </div>

        <label className="grid gap-1.5">
          <span className="text-sm font-medium">Type</span>
          <select className="select select-bordered" value={form.type} onChange={(e) => set("type", e.target.value)} disabled={editing}>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5">
          <span className="text-sm font-medium">Slug</span>
          <input
            className="input input-bordered input-sm font-mono"
            value={form.slug}
            onChange={(e) => {
              setSlugTouched(true);
              set("slug", e.target.value);
            }}
            placeholder="auto from title"
            disabled={editing}
          />
        </label>

        <label className="grid gap-1.5">
          <span className="text-sm font-medium">Date label</span>
          <input className="input input-bordered input-sm" value={form.published} onChange={(e) => set("published", e.target.value)} placeholder="July 2026" />
        </label>

        <label className="grid gap-1.5">
          <span className="text-sm font-medium">{form.type === "opportunity" ? "Company" : "Author"}</span>
          <input className="input input-bordered input-sm" value={form.author} onChange={(e) => set("author", e.target.value)} />
        </label>

        {form.type === "event" && (
          <>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Where</span>
              <input className="input input-bordered input-sm" value={form.meta?.where ?? ""} onChange={(e) => setMeta("where", e.target.value)} placeholder="Windhoek" />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Event kind</span>
              <input className="input input-bordered input-sm" value={form.meta?.kind ?? ""} onChange={(e) => setMeta("kind", e.target.value)} placeholder="Summit, Workshop, Meetup" />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Listing</span>
              <select
                className="select select-bordered select-sm"
                value={form.meta?.timing ?? "upcoming"}
                onChange={(e) => setMeta("timing", e.target.value)}
              >
                <option value="upcoming">Upcoming</option>
                <option value="past">Past event</option>
              </select>
            </label>
          </>
        )}

        {form.type === "opportunity" && (
          <>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Location</span>
              <input className="input input-bordered input-sm" value={form.meta?.location ?? ""} onChange={(e) => setMeta("location", e.target.value)} placeholder="Windhoek / Remote" />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Job type</span>
              <input className="input input-bordered input-sm" value={form.meta?.jobType ?? ""} onChange={(e) => setMeta("jobType", e.target.value)} placeholder="Full-time, Contract" />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Apply URL</span>
              <input className="input input-bordered input-sm font-mono" value={form.meta?.applyUrl ?? ""} onChange={(e) => setMeta("applyUrl", e.target.value)} placeholder="https://" />
            </label>
          </>
        )}

        <MediaPicker
          label="Cover image"
          kind="cover"
          value={form.cover ?? null}
          onChange={(m) => set("cover", m)}
        />

        <label className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium">Published (visible on site)</span>
          <input type="checkbox" className="toggle toggle-primary" checked={form.isPublished} onChange={(e) => set("isPublished", e.target.checked)} />
        </label>
      </div>
    </div>
  );
}
