const STATUS_META = {
  GENERATED: { label: 'Generated', tone: 'neutral' },
  WAITING_FOR_REVIEW: { label: 'Waiting for your review', tone: 'accent' },
  CHANGES_REQUESTED: { label: 'Changes requested', tone: 'neutral' },
  APPROVED: { label: 'Approved', tone: 'success' },
}

export function getReportStatusMeta(status) {
  return STATUS_META[status] || { label: status || 'Unknown', tone: 'neutral' }
}
