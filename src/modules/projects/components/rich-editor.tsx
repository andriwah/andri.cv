import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useEffect, useMemo, useRef } from 'react'

import { Button } from '../../../components/ui/button'
import { m } from '../../../paraglide/messages.js'
import { parseEditorDocument } from '../schemas'
import type { EditorDocument } from '../schemas'

type Locale = 'id' | 'en'

const emptyDocument: EditorDocument = { type: 'doc', content: [{ type: 'paragraph' }] }

export const RichEditor = ({
  id,
  locale,
  value,
  disabled,
  invalid,
  describedBy,
  onChange,
}: {
  id: string
  locale: Locale
  value: unknown
  disabled: boolean
  invalid: boolean
  describedBy: string
  onChange: (body: unknown) => void
}) => {
  const currentValue = useRef(parseEditorDocument(value) ?? emptyDocument)
  currentValue.current = parseEditorDocument(value) ?? emptyDocument
  const attributes = useMemo(
    () => ({
      id,
      'aria-label': `${m.admin_content({}, { locale })} ${locale.toUpperCase()}`,
      class:
        'editor-surface min-h-56 p-editorial-control-padding outline-none [&_p]:mt-editorial-editor-paragraph-top [&_p]:mb-editorial-editor-paragraph-bottom',
      ...(invalid ? { 'aria-invalid': 'true', 'aria-describedby': describedBy } : {}),
    }),
    [describedBy, id, invalid, locale],
  )
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] } })],
    content: parseEditorDocument(value) ?? emptyDocument,
    immediatelyRender: false,
    onUpdate: ({ editor: currentEditor }) => {
      const content = currentEditor.getJSON()
      if (JSON.stringify(content) !== JSON.stringify(currentValue.current)) onChange(content)
    },
    editorProps: {
      attributes,
    },
  })

  useEffect(() => {
    editor?.setOptions({ editorProps: { attributes } })
  }, [attributes, editor])

  useEffect(() => {
    const content = parseEditorDocument(value) ?? emptyDocument
    if (editor && JSON.stringify(editor.getJSON()) !== JSON.stringify(content))
      editor.commands.setContent(content, { emitUpdate: false })
  }, [editor, value])

  useEffect(() => {
    editor?.setEditable(!disabled)
  }, [disabled, editor])

  return (
    <div className="editor-wrap border border-editorial-rule bg-editorial-paper-raised">
      <div
        className="editor-toolbar flex gap-editorial-label-gap border-b border-editorial-rule p-2 [&_button]:min-h-11 [&_button]:min-w-11 [&_button]:px-editorial-toolbar-button-x [&_button]:py-editorial-toolbar-button-y [&_button]:text-type-editorial-toolbar"
        role="group"
        aria-label={m.formatting_toolbar({}, { locale })}
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => editor?.chain().focus().toggleBold().run()}
          aria-pressed={editor?.isActive('bold') ?? false}
        >
          {m.format_bold({}, { locale })}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          aria-pressed={editor?.isActive('italic') ?? false}
        >
          {m.format_italic({}, { locale })}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          aria-label={m.format_heading_2({}, { locale })}
        >
          H2
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          {m.format_list({}, { locale })}
        </Button>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
