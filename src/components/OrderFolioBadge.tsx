'use client'

import { useState } from 'react'
import { CheckIcon, CopyIcon } from '@/components/icons'

export function OrderFolioBadge({ folio }: { folio: string }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(folio)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API can be missing/blocked (older webviews, insecure
      // context) — the folio is still right there in full text, so this is
      // only a lost convenience, never a broken page.
    }
  }

  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Número de pedido</p>
        <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-ink">{folio}</p>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        className="flex shrink-0 items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink transition hover:border-ink-muted"
      >
        {copied ? (
          <CheckIcon className="h-3.5 w-3.5 text-success" />
        ) : (
          <CopyIcon className="h-3.5 w-3.5" />
        )}
        {copied ? 'Copiado' : 'Copiar'}
      </button>
    </div>
  )
}
