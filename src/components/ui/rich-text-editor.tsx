"use client";

import * as React from "react";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  RemoveFormatting,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface RichTextEditorProps {
  name: string;
  initialValue?: string;
  label?: string;
  placeholder?: string;
}

interface ToolbarItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  command: string;
  value?: string;
  isLink?: boolean;
}

const TOOLBAR_ITEMS: ToolbarItem[] = [
  { label: "Tebal", icon: Bold, command: "bold" },
  { label: "Miring", icon: Italic, command: "italic" },
  { label: "Subjudul H2", icon: Heading2, command: "formatBlock", value: "H2" },
  { label: "Subjudul H3", icon: Heading3, command: "formatBlock", value: "H3" },
  { label: "Daftar Bullet", icon: List, command: "insertUnorderedList" },
  { label: "Daftar Nomor", icon: ListOrdered, command: "insertOrderedList" },
  { label: "Kutipan", icon: Quote, command: "formatBlock", value: "BLOCKQUOTE" },
  { label: "Tautan", icon: Link2, command: "createLink", isLink: true },
  { label: "Bersihkan Format", icon: RemoveFormatting, command: "removeFormat" },
];

export function RichTextEditor({
  name,
  initialValue = "",
  label = "Konten Berita",
  placeholder = "Tulis isi berita, hasil kejuaraan, atau informasi latihan di sini...",
}: RichTextEditorProps) {
  const editorRef = React.useRef<HTMLDivElement>(null);
  const [html, setHtml] = React.useState(initialValue);

  React.useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== initialValue) {
      editorRef.current.innerHTML = initialValue;
    }
  }, [initialValue]);

  function handleToolMouseDown(
    event: React.MouseEvent<HTMLButtonElement>,
    item: ToolbarItem
  ) {
    event.preventDefault();
    editorRef.current?.focus();

    if (item.isLink) {
      const url = window.prompt("Masukkan URL tautan (https://...):");
      if (!url || !/^https?:\/\//i.test(url)) return;
      document.execCommand("createLink", false, url);
    } else {
      document.execCommand(item.command, false, item.value);
    }

    if (editorRef.current) {
      setHtml(editorRef.current.innerHTML);
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
        {label}
      </label>
      <input type="hidden" name={name} value={html} />

      <div className="overflow-hidden rounded-xl border border-dojo-border bg-white focus-within:border-dojo-navy-900 focus-within:ring-2 focus-within:ring-dojo-navy-900/10">
        <div className="flex flex-wrap items-center gap-1 border-b border-dojo-border bg-gray-50 px-2.5 py-2">
          {TOOLBAR_ITEMS.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.label}
                type="button"
                title={tool.label}
                onMouseDown={(e) => handleToolMouseDown(e, tool)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-600 transition hover:bg-dojo-navy-100 hover:text-dojo-navy-950"
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}
        </div>

        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={(e) => setHtml(e.currentTarget.innerHTML)}
          className={cn(
            "prose prose-sm max-w-none min-h-[200px] px-4 py-3 text-dojo-obsidian focus:outline-none",
            "empty:before:pointer-events-none empty:before:text-gray-400 empty:before:content-[attr(data-placeholder)]"
          )}
        />
      </div>
      <p className="text-[11px] text-gray-400">
        Konten HTML disanitasi otomatis di server terhadap XSS sebelum disimpan.
      </p>
    </div>
  );
}
