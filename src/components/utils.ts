import type { Option } from '../types'

export function optionLabel(options: Option[], code: string): string {
  const match = options.find((item) => item.code === code)
  return match?.label ?? code
}

export function truncateText(value: string, max: number): string {
  if (value.length <= max) return value
  return `${value.slice(0, max)}...`
}

export function formatDateTime(value: string): string {
  const date = new Date(value)
  const y = String(date.getFullYear())
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d} ${hh}:${mm}`
}

export function normalizeGoodsPreview(goodsText: string): string[] {
  const values = goodsText
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0)

  return Array.from(new Set(values))
}
