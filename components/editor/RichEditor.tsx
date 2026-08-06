"use client";

import { useEffect, useState, useRef } from "react";
import { useEditor, EditorContent, Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Youtube from "@tiptap/extension-youtube";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";

import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListChecks,
  Quote,
  Minus,
  Link as LinkIcon,
  Image as ImageIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Undo,
  Redo,
  Table as TableIcon,
  Highlighter,
  Youtube as YoutubeIcon,
  Plus,
  ChevronDown,
  Pilcrow,
  Code2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const lowlight = createLowlight(common);

type EditorContentJSON = Record<string, unknown>;

interface RichEditorProps {
  content: EditorContentJSON | string | null;
  onChange: (json: EditorContentJSON, html: string) => void;
  placeholder?: string;
}

const EMPTY_DOC: EditorContentJSON = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

function normalizeContent(content: EditorContentJSON | string | null): EditorContentJSON | string {
  if (content == null) return EMPTY_DOC;
  if (typeof content === "string") return content.length > 0 ? content : EMPTY_DOC;
  if (typeof content === "object" && "type" in content) return content;
  return EMPTY_DOC;
}

/* -------------------- UI primitives -------------------- */

function ToolbarButton({
  onClick,
  active,
  disabled,
  children,
  title,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        "h-8 min-w-8 px-1.5 rounded-md flex items-center justify-center gap-1 text-sm transition-colors flex-shrink-0",
        "hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed",
        active && "bg-primary/15 text-primary hover:bg-primary/20"
      )}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <div className="w-px h-5 bg-border mx-1 flex-shrink-0" />;
}

function useClickOutside(ref: React.RefObject<HTMLDivElement | null>, onClose: () => void) {
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [ref, onClose]);
}

/* -------------------- Dropdown menus -------------------- */

function BlockTypeMenu({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false));

  const items = [
    { label: "Paragraph", icon: Pilcrow, action: () => editor.chain().focus().setParagraph().run(), active: editor.isActive("paragraph") && !editor.isActive("heading") },
    { label: "Heading 1", icon: Heading1, action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: editor.isActive("heading", { level: 1 }) },
    { label: "Heading 2", icon: Heading2, action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive("heading", { level: 2 }) },
    { label: "Heading 3", icon: Heading3, action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive("heading", { level: 3 }) },
    { label: "Bullet list", icon: List, action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive("bulletList") },
    { label: "Numbered list", icon: ListOrdered, action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive("orderedList") },
    { label: "Task list", icon: ListChecks, action: () => editor.chain().focus().toggleTaskList().run(), active: editor.isActive("taskList") },
    { label: "Quote", icon: Quote, action: () => editor.chain().focus().toggleBlockquote().run(), active: editor.isActive("blockquote") },
    { label: "Code block", icon: Code2, action: () => editor.chain().focus().toggleCodeBlock().run(), active: editor.isActive("codeBlock") },
  ];

  const current = items.find((i) => i.active) || items[0];
  const CurrentIcon = current.icon;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="h-8 px-2 rounded-md hover:bg-secondary flex items-center gap-1.5 text-sm"
      >
        <CurrentIcon className="w-4 h-4" />
        <span className="hidden sm:inline">{current.label}</span>
        <ChevronDown className="w-3 h-3 opacity-60" />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-52 rounded-lg border border-border bg-popover shadow-lg z-50 py-1">
          {items.map((it) => {
            const Icon = it.icon;
            return (
              <button
                key={it.label}
                type="button"
                onClick={() => {
                  it.action();
                  setOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-secondary",
                  it.active && "text-primary font-medium"
                )}
              >
                <Icon className="w-4 h-4" />
                {it.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function InsertMenu({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false));

  const items = [
    { label: "Image", icon: ImageIcon, action: () => { const url = window.prompt("Image URL"); if (url) editor.chain().focus().setImage({ src: url }).run(); } },
    { label: "YouTube video", icon: YoutubeIcon, action: () => { const url = window.prompt("YouTube URL"); if (url) editor.commands.setYoutubeVideo({ src: url }); } },
    { label: "Table", icon: TableIcon, action: () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
    { label: "Divider", icon: Minus, action: () => editor.chain().focus().setHorizontalRule().run() },
    { label: "Link", icon: LinkIcon, action: () => { const url = window.prompt("URL"); if (url) editor.chain().focus().setLink({ href: url }).run(); } },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="h-8 px-2 rounded-md hover:bg-secondary flex items-center gap-1.5 text-sm"
        title="Insert"
      >
        <Plus className="w-4 h-4" />
        <span className="hidden md:inline">Insert</span>
        <ChevronDown className="w-3 h-3 opacity-60" />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-48 rounded-lg border border-border bg-popover shadow-lg z-50 py-1">
          {items.map((it) => {
            const Icon = it.icon;
            return (
              <button
                key={it.label}
                type="button"
                onClick={() => {
                  it.action();
                  setOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-secondary"
              >
                <Icon className="w-4 h-4" />
                {it.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AlignMenu({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false));

  const options = [
    { label: "Left", icon: AlignLeft, value: "left" as const },
    { label: "Center", icon: AlignCenter, value: "center" as const },
    { label: "Right", icon: AlignRight, value: "right" as const },
    { label: "Justify", icon: AlignJustify, value: "justify" as const },
  ];

  const current = options.find((o) => editor.isActive({ textAlign: o.value })) || options[0];
  const CurrentIcon = current.icon;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="h-8 px-1.5 rounded-md hover:bg-secondary flex items-center gap-1"
        title="Alignment"
      >
        <CurrentIcon className="w-4 h-4" />
        <ChevronDown className="w-3 h-3 opacity-60" />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-36 rounded-lg border border-border bg-popover shadow-lg z-50 py-1">
          {options.map((o) => {
            const Icon = o.icon;
            const active = editor.isActive({ textAlign: o.value });
            return (
              <button
                key={o.value}
                type="button"
                onClick={() => {
                  editor.chain().focus().setTextAlign(o.value).run();
                  setOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-secondary",
                  active && "text-primary font-medium"
                )}
              >
                <Icon className="w-4 h-4" />
                {o.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* -------------------- Toolbar -------------------- */

function Toolbar({ editor }: { editor: Editor }) {
  if (!editor) return null;

  return (
    <div className="sticky top-0 z-30 bg-card/95 backdrop-blur-sm border-b border-border rounded-t-2xl">
      <div className="flex items-center gap-0.5 px-2 py-1.5 flex-wrap">
        <ToolbarButton onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Undo (⌘Z)">
          <Undo className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Redo (⌘⇧Z)">
          <Redo className="w-4 h-4" />
        </ToolbarButton>

        <Divider />

        <BlockTypeMenu editor={editor} />

        <Divider />

        <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="Bold (⌘B)">
          <Bold className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="Italic (⌘I)">
          <Italic className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Underline (⌘U)">
          <UnderlineIcon className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} title="Strikethrough">
          <Strikethrough className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive("code")} title="Inline code (⌘E)">
          <Code className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleHighlight().run()} active={editor.isActive("highlight")} title="Highlight">
          <Highlighter className="w-4 h-4" />
        </ToolbarButton>

        <Divider />

        <AlignMenu editor={editor} />

        <Divider />

        <InsertMenu editor={editor} />
      </div>
    </div>
  );
}

/* -------------------- Bubble menu removed (Tiptap v3 moved BubbleMenu out) -------------------- */

/* -------------------- Main -------------------- */

export function RichEditor({
  content,
  onChange,
  placeholder = "Start writing your story...",
}: RichEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        link: { openOnClick: false, autolink: true },
      }),
      Image.configure({ HTMLAttributes: { class: "rounded-lg" } }),
      Placeholder.configure({
        placeholder: ({ node, pos }) => {
          if (pos === 0 && node.type.name === "paragraph") return placeholder;
          if (node.type.name === "heading") return `Heading ${node.attrs.level}`;
          return "";
        },
        showOnlyCurrent: false,
        includeChildren: true,
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
      Youtube.configure({ controls: true, nocookie: true }),
      CodeBlockLowlight.configure({ lowlight }),
    ],
    content: normalizeContent(content),
    onUpdate: ({ editor }) => {
      onChange(editor.getJSON() as EditorContentJSON, editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-lg dark:prose-invert max-w-none focus:outline-none min-h-[500px] py-8 px-4 md:px-8",
      },
    },
    immediatelyRender: false,
  });

  // Sync external content changes
  useEffect(() => {
    if (!editor) return;
    const incoming = normalizeContent(content);
    const current = editor.getJSON();
    if (JSON.stringify(current) === JSON.stringify(incoming)) return;
    if (typeof incoming === "string" && incoming === editor.getHTML()) return;
    editor.commands.setContent(incoming as never, { emitUpdate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, editor]);

  if (!editor) {
    return (
      <div className="border border-border rounded-2xl overflow-hidden bg-card">
        <div className="h-11 border-b border-border bg-secondary/40 animate-pulse" />
        <div className="h-96 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="border border-border rounded-2xl bg-card shadow-sm focus-within:border-primary/40 focus-within:shadow-md transition-all">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
