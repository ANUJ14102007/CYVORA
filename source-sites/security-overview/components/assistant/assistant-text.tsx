import type { ReactNode } from 'react'

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let tokenIndex = 0

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index))
    const token = match[0]
    if (token.startsWith('**')) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${tokenIndex}`} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>,
      )
    } else {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${tokenIndex}`}
          className="rounded bg-surface-strong px-1 py-0.5 font-mono text-[12px] text-foreground"
        >
          {token.slice(1, -1)}
        </code>,
      )
    }
    lastIndex = match.index + token.length
    tokenIndex += 1
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex))
  return nodes
}

function isBlockStart(line: string) {
  return line.startsWith('### ') || line.startsWith('## ') || line.startsWith('# ') || line.startsWith('- ') || /^\d+\.\s/.test(line)
}

export function AssistantText({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let index = 0
  let key = 0

  while (index < lines.length) {
    const line = lines[index]

    if (!line.trim()) {
      index += 1
      continue
    }

    if (line.startsWith('### ') || line.startsWith('## ') || line.startsWith('# ')) {
      const heading = line.replace(/^#{1,3}\s+/, '')
      blocks.push(
        <h3
          key={key}
          className="mt-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-primary first:mt-0"
        >
          {renderInline(heading, `ah-${key}`)}
        </h3>,
      )
      index += 1
      key += 1
      continue
    }

    if (line.startsWith('- ')) {
      const items: string[] = []
      while (index < lines.length && lines[index].startsWith('- ')) {
        items.push(lines[index].slice(2))
        index += 1
      }
      blocks.push(
        <ul key={key} className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-foreground marker:text-primary">
          {items.map((item, itemIndex) => (
            <li key={itemIndex} className="pl-0.5">
              {renderInline(item, `aul-${key}-${itemIndex}`)}
            </li>
          ))}
        </ul>,
      )
      key += 1
      continue
    }

    if (/^\d+\.\s/.test(line)) {
      const items: string[] = []
      while (index < lines.length && /^\d+\.\s/.test(lines[index])) {
        items.push(lines[index].replace(/^\d+\.\s/, ''))
        index += 1
      }
      blocks.push(
        <ol
          key={key}
          className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-foreground marker:font-semibold marker:text-primary"
        >
          {items.map((item, itemIndex) => (
            <li key={itemIndex} className="pl-0.5">
              {renderInline(item, `aol-${key}-${itemIndex}`)}
            </li>
          ))}
        </ol>,
      )
      key += 1
      continue
    }

    const paragraphLines: string[] = [line]
    index += 1
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) {
      paragraphLines.push(lines[index])
      index += 1
    }
    blocks.push(
      <p key={key} className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
        {renderInline(paragraphLines.join('\n'), `ap-${key}`)}
      </p>,
    )
    key += 1
  }

  return <div className="flex flex-col gap-2.5">{blocks}</div>
}
