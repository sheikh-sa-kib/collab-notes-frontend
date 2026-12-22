'use client';

import React from 'react';
import type { Editor } from '@tiptap/react';
import {
  Heading2,
  Bold,
  Italic,
  Code,
  List,
  Link as LinkIcon,
} from 'lucide-react';

interface EditorToolbarProps {
  editor: Editor | null;
  readOnly?: boolean;
}

export function EditorToolbar({ editor, readOnly }: EditorToolbarProps) {
  if (!editor || readOnly) {
    return null;
  }

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL', previousUrl);
    if (url === null) {
      return;
    }
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const controls = [
    {
      name: 'Heading 2',
      icon: Heading2,
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      isActive: editor.isActive('heading', { level: 2 }),
    },
    {
      name: 'Bold',
      icon: Bold,
      action: () => editor.chain().focus().toggleBold().run(),
      isActive: editor.isActive('bold'),
    },
    {
      name: 'Italic',
      icon: Italic,
      action: () => editor.chain().focus().toggleItalic().run(),
      isActive: editor.isActive('italic'),
    },
    {
      name: 'Code Block',
      icon: Code,
      action: () => editor.chain().focus().toggleCodeBlock().run(),
      isActive: editor.isActive('codeBlock'),
    },
    {
      name: 'Bullet List',
      icon: List,
      action: () => editor.chain().focus().toggleBulletList().run(),
      isActive: editor.isActive('bulletList'),
    },
    {
      name: 'Link',
      icon: LinkIcon,
      action: setLink,
      isActive: editor.isActive('link'),
    },
  ];

  return (
    <div
      aria-label="Editor formatting toolbar"
      className="flex flex-col items-center gap-2 p-1.5 rounded-xl select-none sticky top-20 z-20"
    >
      {controls.map((c) => {
        const Icon = c.icon;
        return (
          <button
            key={c.name}
            type="button"
            onClick={c.action}
            aria-label={c.name}
            aria-pressed={c.isActive}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
              c.isActive
                ? 'bg-paper-raised text-quill'
                : 'text-ink-2 hover:bg-paper-raised hover:text-ink'
            }`}
          >
            <Icon className="w-4 h-4" strokeWidth={1.5} />
          </button>
        );
      })}
    </div>
  );
}
