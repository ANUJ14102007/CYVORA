'use client'

import { Button } from '@/components/ui/button'
import { PrinterIcon } from '@/components/icons'

export function PrintButton() {
  return (
    <Button variant="glass" onClick={() => window.print()}>
      <PrinterIcon className="size-4" />
      Print or save as PDF
    </Button>
  )
}
