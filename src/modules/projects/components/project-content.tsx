import type { EditorDocument, EditorNode } from '../schemas'
import { projectProseClass } from '../../../lib/editorial-classes'

type NodeProps = { node: EditorNode }

const renderText = (text: string, marks: NonNullable<EditorNode['marks']>) =>
  marks.reduce<React.ReactNode>((value, mark) => {
    if (mark.type === 'bold') return <strong>{value}</strong>
    if (mark.type === 'italic') return <em>{value}</em>
    if (mark.type === 'strike') return <s>{value}</s>
    if (mark.type === 'code') return <code>{value}</code>
    if (mark.type === 'link')
      return (
        <a href={mark.attrs?.href} rel="noreferrer">
          {value}
        </a>
      )
    return value
  }, text)

const ProjectNode = ({ node }: NodeProps): React.ReactNode => {
  const children = (node.content ?? []).map((child, index) => (
    <ProjectNode key={`${child.type}-${index}`} node={child} />
  ))
  if (node.type === 'text') return renderText(node.text ?? '', node.marks ?? [])
  if (node.type === 'doc') return <>{children}</>
  if (node.type === 'heading')
    return node.attrs?.level === 3 ? <h3>{children}</h3> : <h2>{children}</h2>
  if (node.type === 'bulletList') return <ul>{children}</ul>
  if (node.type === 'orderedList') return <ol>{children}</ol>
  if (node.type === 'listItem') return <li>{children}</li>
  if (node.type === 'blockquote') return <blockquote>{children}</blockquote>
  if (node.type === 'codeBlock')
    return (
      <pre>
        <code>{children}</code>
      </pre>
    )
  if (node.type === 'hardBreak') return <br />
  if (node.type === 'horizontalRule') return <hr />
  if (node.type === 'paragraph') return <p>{children}</p>
  return null
}

export const ProjectContent = ({ document }: { document: EditorDocument }) => (
  <div className={`project-prose ${projectProseClass}`}>
    <ProjectNode node={document} />
  </div>
)
