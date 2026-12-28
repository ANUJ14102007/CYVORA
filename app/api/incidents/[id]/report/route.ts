import { NextResponse } from 'next/server'
import { reportFileName } from '@/lib/incidents/report'
import { getLatestReport } from '@/lib/incidents/repository'
import { getWorkspaceId } from '@/lib/workspace'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const workspaceId = await getWorkspaceId()

  if (!workspaceId) {
    return NextResponse.json({ error: 'Report not found.' }, { status: 404 })
  }

  const data = await getLatestReport(workspaceId, id)
  if (!data || !data.report) {
    return NextResponse.json({ error: 'No report has been generated for this record.' }, { status: 404 })
  }

  const fileName = reportFileName(data.incident)

  return new NextResponse(data.report.body, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Disposition': `attachment; filename="${fileName}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
