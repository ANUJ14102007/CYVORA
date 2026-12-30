import type { ReactNode } from 'react'

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const pattern = /(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let tokenIndex = 0

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith('**')) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${tokenIndex}`} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>,
      )
    } else {
      nodes.push(
        <a
          key={`${keyPrefix}-a-${tokenIndex}`}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all font-medium text-primary underline underline-offset-2"
        >
          {token}
        </a>,
      )
    }
    lastIndex = match.index + token.length
    tokenIndex += 1
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }
  return nodes
}

function splitTableRow(line: string) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.replace(/\\\|/g, '|').trim())
}

function isSeparatorRow(cells: string[]) {
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell))
}

function isSpecialStart(line: string) {
  return (
    line.startsWith('# ') ||
    line.startsWith('## ') ||
    line.startsWith('### ') ||
    line.startsWith('> ') ||
    line.startsWith('|') ||
    line.startsWith('- ') ||
    /^\d+\.\s/.test(line) ||
    line.trim() === '---'
  )
}

export function ReportSheet({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let index = 0
  let key = 0

  while (index < lines.length) {
    const line = lines[index]

    if (!line.trim()) {
      index += 1
      continue
    }

    if (line.startsWith('# ')) {
      blocks.push(
        <h1
          key={key}
          className="font-serif text-2xl font-semibold leading-tight tracking-tight text-balance sm:text-3xl"
        >
          {renderInline(line.slice(2), `h1-${key}`)}
        </h1>,
      )
      index += 1
      key += 1
      continue
    }

    if (line.startsWith('## ')) {
      blocks.push(
        <h2
          key={key}
          className="border-b border-border/60 pb-2 pt-4 font-serif text-xl font-semibold tracking-tight"
        >
          {renderInline(line.slice(3), `h2-${key}`)}
        </h2>,
      )
      index += 1
      key += 1
      continue
    }

    if (line.startsWith('### ')) {
      blocks.push(
        <h3 key={key} className="pt-2 text-sm font-semibold leading-snug text-foreground">
          {renderInline(line.slice(4), `h3-${key}`)}
        </h3>,
      )
      index += 1
      key += 1
      continue
    }

    if (line.trim() === '---') {
      blocks.push(<hr key={key} className="my-4 border-border/70" />)
      index += 1
      key += 1
      continue
    }

    if (line.startsWith('> ')) {
      const quoteLines: string[] = []
      while (index < lines.length && lines[index].startsWith('> ')) {
        quoteLines.push(lines[index].slice(2))
        index += 1
      }
      blocks.push(
        <blockquote
          key={key}
          className="rounded-r-xl border-l-2 border-warning/70 bg-warning/8 px-4 py-3 text-sm leading-relaxed text-foreground"
        >
          {renderInline(quoteLines.join(' '), `quote-${key}`)}
        </blockquote>,
      )
      key += 1
      continue
    }

    if (line.startsWith('|')) {
      const tableLines: string[] = []
      while (index < lines.length && lines[index].startsWith('|')) {
        tableLines.push(lines[index])
        index += 1
      }
      const parsed = tableLines.map(splitTableRow)
      const header = parsed[0] ?? []
      const bodyRows = parsed.filter((cells, rowIndex) => rowIndex > 0 && !isSeparatorRow(cells))

      blocks.push(
        <div key={key} className="overflow-x-auto rounded-panel border border-border">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-surface">
              <tr>
                {header.map((cell, cellIndex) => (
                  <th
                    key={cellIndex}
                    scope="col"
                    className="px-3.5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground"
                  >
                    {renderInline(cell, `th-${key}-${cellIndex}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {bodyRows.map((cells, rowIndex) => (
                <tr key={rowIndex}>
                  {cells.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="break-words px-3.5 py-2.5 align-top text-[13px] leading-relaxed text-foreground"
                    >
                      {renderInline(cell, `td-${key}-${rowIndex}-${cellIndex}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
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
        <ol key={key} className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-foreground marker:font-semibold marker:text-primary">
          {items.map((item, itemIndex) => (
            <li key={itemIndex} className="pl-1">
              {renderInline(item, `ol-${key}-${itemIndex}`)}
            </li>
          ))}
        </ol>,
      )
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
        <ul key={key} className="list-disc space-y-1.5 pl-5 text-[13px] leading-relaxed text-foreground marker:text-primary">
          {items.map((item, itemIndex) => (
            <li key={itemIndex} className="pl-1">
              {renderInline(item, `ul-${key}-${itemIndex}`)}
            </li>
          ))}
        </ul>,
      )
      key += 1
      continue
    }

    const paragraphLines: string[] = [line]
    index += 1
    while (index < lines.length && lines[index].trim() && !isSpecialStart(lines[index])) {
      paragraphLines.push(lines[index])
      index += 1
    }
    blocks.push(
      <p key={key} className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
        {renderInline(paragraphLines.join('\n'), `p-${key}`)}
      </p>,
    )
    key += 1
  }

  return <div className="flex flex-col gap-3.5">{blocks}</div>
}
