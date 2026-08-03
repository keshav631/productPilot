function extractField(text, label, nextLabels = []) {
  if (!text) return ''
  const escapedNext = nextLabels.map((item) => item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const nextPattern = escapedNext.length ? `(?=\\s*(?:${escapedNext.join('|')}):|$)` : '$'
  const regex = new RegExp(`${label}:\\s*([\\s\\S]*?)${nextPattern}`, 'i')
  const match = text.match(regex)
  return match?.[1]?.trim().replace(/\.$/, '') || ''
}

export function parseAudience(item) {
  if (!item || typeof item !== 'string') {
    return { name: 'Audience', description: '', painPoints: [], goals: [] }
  }

  const name = extractField(item, 'Name', ['Description', 'Pain Points', 'Goals'])
  const description = extractField(item, 'Description', ['Pain Points', 'Goals'])
  const painPointsRaw = extractField(item, 'Pain Points', ['Goals'])
  const goalsRaw = extractField(item, 'Goals')

  if (!name && !description) {
    return {
      name: item,
      description: '',
      painPoints: [],
      goals: [],
    }
  }

  return {
    name: name || 'Audience',
    description,
    painPoints: painPointsRaw
      ? painPointsRaw.split(/;|•/).map((part) => part.trim()).filter(Boolean)
      : [],
    goals: goalsRaw
      ? goalsRaw.split(/;|•/).map((part) => part.trim()).filter(Boolean)
      : [],
  }
}

export function parseFeature(item) {
  if (!item || typeof item !== 'string') {
    return { name: 'Feature', description: '', priority: 'Medium' }
  }

  const name = extractField(item, 'Feature', ['Description', 'Priority'])
  const description = extractField(item, 'Description', ['Priority'])
  const priorityRaw = extractField(item, 'Priority')
  const priorityMatch = priorityRaw.match(/high|medium|low/i)
  const priority = priorityMatch
    ? priorityMatch[0].charAt(0).toUpperCase() + priorityMatch[0].slice(1).toLowerCase()
    : 'Medium'

  if (!name && !description) {
    return { name: item, description: '', priority: 'Medium' }
  }

  return {
    name: name || 'Feature',
    description,
    priority,
  }
}

export function parseNfr(item) {
  if (!item || typeof item !== 'string') {
    return { label: 'Requirement', value: '' }
  }

  const match = item.match(/^(Performance|Security|Scalability|Availability|Usability)\s*:\s*([\s\S]+)$/i)
  if (!match) {
    return { label: 'Requirement', value: item }
  }

  return {
    label: match[1].charAt(0).toUpperCase() + match[1].slice(1),
    value: match[2].trim(),
  }
}

export function contentToCopyText(title, content) {
  if (typeof content === 'string') return `${title}\n\n${content}`
  if (Array.isArray(content)) return `${title}\n\n${content.map((item) => `- ${item}`).join('\n')}`
  return title
}
