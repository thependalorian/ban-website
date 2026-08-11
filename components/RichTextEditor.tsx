"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import ImageExt from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { useRef } from "react";
import { Icon } from "./Icon";

type Props = { value: string; onChange: (html: string) => void };

// Google-Docs-style WYSIWYG. Produces clean HTML consumed by ArticleView / public pages.
export function RichTextEditor({ value, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false, autolink: true }),
      ImageExt.configure({ inline: false }),
      Placeholder.configure({ placeholder: "Write the content here…" }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class:
          "prose max-w-none min-h-[320px] rounded-b-box border border-t-0 border-base-300 bg-base-100 p-4 focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  if (!editor) {
    return <div className="min-h-[380px] animate-pulse rounded-box border border-base-300 bg-base-200/40" />;
  }

  const Btn = ({
    on,
    active,
    label,
    children,
  }: {
    on: () => void;
    active?: boolean;
    label: string;
    children: React.ReactNode;
  }) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={on}
      className={`btn btn-sm btn-ghost ${active ? "bg-base-300" : ""}`}
    >
      {children}
    </button>
  );

  async function insertImage(file: File) {
    if (!editor) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", "image");
    fd.append("visibility", "public");
    const res = await fetch("/api/media/upload", { method: "POST", body: fd });
    const j = await res.json();
    if (res.ok && j.media?.url) {
      editor.chain().focus().setImage({ src: j.media.url, alt: j.media.altText ?? "" }).run();
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-0.5 rounded-t-box border border-base-300 bg-base-200 p-1">
        <Btn label="Bold" on={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")}>
          <span className="font-bold">B</span>
        </Btn>
        <Btn label="Italic" on={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")}>
          <span className="italic">I</span>
        </Btn>
        <div className="mx-1 h-5 w-px bg-base-300" />
        <Btn label="Heading 2" on={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })}>
          H2
        </Btn>
        <Btn label="Heading 3" on={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })}>
          H3
        </Btn>
        <div className="mx-1 h-5 w-px bg-base-300" />
        <Btn label="Bullet list" on={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")}>
          • List
        </Btn>
        <Btn label="Numbered list" on={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")}>
          1. List
        </Btn>
        <Btn label="Quote" on={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")}>
          &ldquo; &rdquo;
        </Btn>
        <div className="mx-1 h-5 w-px bg-base-300" />
        <Btn
          label="Link"
          on={() => {
            const url = window.prompt("Link URL");
            if (url) editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
            else editor.chain().focus().unsetLink().run();
          }}
          active={editor.isActive("link")}
        >
          <Icon name="arrowUpRight" size={16} />
        </Btn>
        <Btn label="Insert image" on={() => fileRef.current?.click()}>
          <Icon name="download" size={16} className="rotate-180" />
        </Btn>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && insertImage(e.target.files[0])}
        />
        <div className="mx-1 h-5 w-px bg-base-300" />
        <Btn label="Undo" on={() => editor.chain().focus().undo().run()}>
          ↶
        </Btn>
        <Btn label="Redo" on={() => editor.chain().focus().redo().run()}>
          ↷
        </Btn>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
