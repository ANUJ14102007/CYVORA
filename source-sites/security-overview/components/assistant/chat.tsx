'use client'

import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { AssistantText } from '@/components/assistant/assistant-text'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  AlertIcon,
  AssistantIcon,
  RefreshIcon,
  SendIcon,
  StopIcon,
} from '@/components/icons'

export function AssistantChat({
  initialQuestion,
  suggestedQuestions,
}: {
  initialQuestion: string
  suggestedQuestions: string[]
}) {
  const transport = useMemo(() => new DefaultChatTransport({ api: '/api/assistant' }), [])
  const { messages, sendMessage, status, stop, error, setMessages, regenerate } = useChat({ transport })
  const [input, setInput] = useState(initialQuestion)
  const endRef = useRef<HTMLDivElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  const busy = status === 'submitted' || status === 'streaming'
  const canSend = input.trim().length > 0 && !busy

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    endRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'end' })
  }, [messages, status])

  function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || busy) return
    sendMessage({ text: trimmed.slice(0, 4000) })
    setInput('')
    textareaRef.current?.focus()
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    send(input)
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey) return
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    event.preventDefault()
    send(input)
  }

  function clearConversation() {
    if (busy) stop()
    setMessages([])
  }

  return (
    <section
      className="glass specular flex min-h-[600px] flex-col overflow-hidden rounded-glass"
      aria-labelledby="assistant-chat-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-xl border border-primary/35 bg-primary/12 text-primary">
            <AssistantIcon className="size-[18px]" />
          </span>
          <div>
            <h2 id="assistant-chat-title" className="font-serif text-base font-semibold leading-tight tracking-tight">
              Conversation
            </h2>
            <p className="text-[11px] text-muted-foreground">Grounded in the glossary and recent CISA advisories</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="sim">Human review required</Badge>
          <Button
            variant="quiet"
            size="sm"
            onClick={clearConversation}
            disabled={messages.length === 0 && !busy}
          >
            <RefreshIcon className="size-3.5" />
            New chat
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6" aria-label="Conversation messages">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col justify-center">
            <div className="mx-auto w-full max-w-xl">
              <span className="flex size-10 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
                <AssistantIcon className="size-5" />
              </span>
              <h3 className="mt-4 font-serif text-2xl font-semibold tracking-tight text-balance">
                Ask a defensive question
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Explain a term, unpack a CISA advisory or think through a suspicious message. Answers are
                educational only and never a live assessment of your systems.
              </p>
              <div className="mt-5 flex flex-col gap-2">
                {suggestedQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => send(question)}
                    className="focus-ring glass-inset glass-hover rounded-2xl px-4 py-3 text-left text-[13px] font-medium leading-snug text-foreground"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {messages.map((message) => {
              const text = message.parts
                .filter((part): part is { type: 'text'; text: string } => part.type === 'text' && 'text' in part)
                .map((part) => part.text)
                .join('')

              if (!text) return null

              if (message.role === 'user') {
                return (
                  <div key={message.id} className="flex justify-end">
                    <div className="max-w-[88%] rounded-2xl rounded-br-md border border-primary/25 bg-primary/10 px-4 py-2.5">
                      <span className="sr-only">Message from you: </span>
                      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                        {text}
                      </p>
                    </div>
                  </div>
                )
              }

              return (
                <div key={message.id} className="flex items-start gap-3">
                  <span
                    className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary"
                    aria-hidden="true"
                  >
                    <AssistantIcon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md border border-border bg-background/40 px-4 py-3">
                    <span className="sr-only">Assistant response: </span>
                    <AssistantText text={text} />
                  </div>
                </div>
              )
            })}

            {status === 'submitted' ? (
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex size-7 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                  <AssistantIcon className="size-4" />
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="animate-pulse-soft size-1.5 rounded-full bg-primary" aria-hidden="true" />
                  Thinking about your question…
                </span>
              </div>
            ) : null}

            <span className="sr-only" role="status" aria-live="polite">
              {status === 'submitted'
                ? 'Assistant is thinking.'
                : status === 'streaming'
                  ? 'Assistant is responding.'
                  : ''}
            </span>

            {error ? (
              <div
                className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-danger/40 bg-danger/10 px-4 py-3"
                role="alert"
              >
                <p className="inline-flex items-start gap-2 text-[13px] leading-relaxed text-danger">
                  <AlertIcon className="mt-0.5 size-4 shrink-0" />
                  Something went wrong while contacting the assistant. Nothing you typed was saved. Check
                  your connection and try again.
                </p>
                <Button variant="glass" size="sm" onClick={() => regenerate()}>
                  <RefreshIcon className="size-3.5" />
                  Try again
                </Button>
              </div>
            ) : null}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-border/60 px-4 py-3.5 sm:px-6 sm:py-4">
        <form onSubmit={onSubmit} className="flex items-end gap-2.5">
          <div className="min-w-0 flex-1">
            <label htmlFor="assistant-input" className="sr-only">
              Ask the assistant
            </label>
            <textarea
              ref={textareaRef}
              id="assistant-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onKeyDown}
              rows={2}
              maxLength={4000}
              placeholder="Ask about an advisory, a term or a suspicious message…"
              aria-describedby="assistant-input-hint"
              className="focus-ring max-h-40 min-h-[52px] w-full resize-none rounded-2xl border border-border bg-background-elevated/70 px-3.5 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {busy ? (
              <Button variant="glass" onClick={() => stop()} aria-label="Stop generating">
                <StopIcon className="size-4" />
                Stop
              </Button>
            ) : null}
            <Button type="submit" variant="primary" disabled={!canSend} aria-label="Send message">
              <SendIcon className="size-4" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </div>
        </form>
        <p id="assistant-input-hint" className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          Enter to send · Shift+Enter for a new line. Never paste passwords, one-time codes, keys or personal
          data — secret-like content is blocked before it leaves CYVORA. Answers are assistive and need
          human review.
        </p>
      </div>
    </section>
  )
}
