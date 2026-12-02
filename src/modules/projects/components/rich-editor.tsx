import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useEffect, useRef } from 'react'

import { m } from '../../../paraglide/messages.js'
import { parseEditorDocument } from '../schemas'
import type { EditorDocument } from '../schemas'

type Locale = 'id' | 'en'

const emptyDocument: EditorDocument = { type: 'doc', content: [{ type: 'paragraph' }] }

export const RichEditor = ({
  locale,
  value,
  disabled,
  onChange,
}: {
  locale: Locale
  value: unknown
  disabled: boolean
  onChange: (body: unknown) => void
}) => {
  const currentValue = useRef(parseEditorDocument(value) ?? emptyDocument)
  currentValue.current = parseEditorDocument(value) ?? emptyDocument
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] } })],
    content: parseEditorDocument(value) ?? emptyDocument,
    immediatelyRender: false,
    onUpdate: ({ editor: currentEditor }) => {
      const content = currentEditor.getJSON()
      if (JSON.stringify(content) !== JSON.stringify(currentValue.current)) onChange(content)
    },
    editorProps: {
      attributes: {
        'aria-label': `${m.admin_content()} ${locale.toUpperCase()}`,
        class: 'editor-surface',
      },
    },
  })

  useEffect(() => {
    const content = parseEditorDocument(value) ?? emptyDocument
    if (editor && JSON.stringify(editor.getJSON()) !== JSON.stringify(content))
      editor.commands.setContent(content, { emitUpdate: false })
  }, [editor, value])

  useEffect(() => {
    editor?.setEditable(!disabled)
  }, [disabled, editor])

  return (
    <div className="editor-wrap">
      <div className="editor-toolbar" aria-label="Formatting">
        <button
          type="button"
          disabled={disabled}
          onClick={() => editor?.chain().focus().toggleBold().run()}
          aria-pressed={editor?.isActive('bold') ?? false}
        >
          Bold
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          aria-pressed={editor?.isActive('italic') ?? false}
        >
          Italic
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          List
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
