import type {
  ApiFieldErrors,
  MetaResponse,
  StationListResponse,
  StationRecord,
  StationSearchParams,
  StationUpsertRequest,
} from './types'

const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '')
  ?? 'http://127.0.0.1:8000/api'

export class ApiError extends Error {
  status: number
  data: unknown

  constructor(status: number, message: string, data: unknown) {
    super(message)
    this.status = status
    this.data = data
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  try {
    res = await fetch(`${API_BASE}${normalizedPath}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      ...init,
    })
  } catch {
    throw new ApiError(0, '通信に失敗しました。サーバー接続を確認してください。', null)
  }

  const text = await res.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!res.ok) {
    throw new ApiError(res.status, `API error: ${res.status}`, data)
  }

  return data as T
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isOptionArray(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.every(
      (item) => isObject(item) && typeof item.code === 'string' && typeof item.label === 'string',
    )
  )
}

function isMetaResponse(value: unknown): value is MetaResponse {
  if (!isObject(value)) return false
  return (
    isOptionArray(value.species) &&
    isOptionArray(value.station_types) &&
    isOptionArray(value.guild_types) &&
    isOptionArray(value.guild_items)
  )
}

function isStationRecord(value: unknown): value is StationRecord {
  if (!isObject(value)) return false
  return (
    typeof value.id === 'number' &&
    typeof value.system_name === 'string' &&
    typeof value.species === 'string' &&
    typeof value.station_type === 'string' &&
    typeof value.guild_type === 'string' &&
    Array.isArray(value.guild_items) &&
    value.guild_items.every((item) => typeof item === 'string') &&
    Array.isArray(value.goods) &&
    value.goods.every((item) => typeof item === 'string') &&
    (
      typeof value.record_info === 'string' ||
      value.record_info === null ||
      value.record_info === undefined
    ) &&
    typeof value.created_at === 'string' &&
    typeof value.updated_at === 'string'
  )
}

function isStationListResponse(value: unknown): value is StationListResponse {
  if (!isObject(value)) return false
  return (
    typeof value.count === 'number' &&
    (typeof value.next === 'string' || value.next === null) &&
    (typeof value.previous === 'string' || value.previous === null) &&
    Array.isArray(value.results) &&
    value.results.every(isStationRecord)
  )
}

function buildStationQuery(params: StationSearchParams): string {
  const query = new URLSearchParams()

  if (params.system_name) query.set('system_name', params.system_name)
  if (params.species) query.set('species', params.species)
  if (params.station_type) query.set('station_type', params.station_type)
  if (params.guild_type) query.set('guild_type', params.guild_type)
  if (params.good) query.set('good', params.good)

  for (const item of params.guild_item ?? []) {
    query.append('guild_item', item)
  }

  if (params.page) query.set('page', String(params.page))
  if (params.page_size) query.set('page_size', String(params.page_size))
  if (params.ordering) query.set('ordering', params.ordering)

  return query.toString()
}

export async function fetchMeta(): Promise<MetaResponse> {
  const data = await request<unknown>('/meta', { method: 'GET' })
  if (!isMetaResponse(data)) {
    throw new ApiError(0, 'マスタ情報の形式が不正です。API接続先を確認してください。', data)
  }
  return data
}

export async function fetchStations(params: StationSearchParams): Promise<StationListResponse> {
  const query = buildStationQuery(params)
  const data = await request<unknown>(`/stations${query ? `?${query}` : ''}`, { method: 'GET' })
  if (!isStationListResponse(data)) {
    throw new ApiError(0, '一覧データの形式が不正です。API接続先を確認してください。', data)
  }
  return data
}

export async function fetchStation(id: number): Promise<StationRecord> {
  const data = await request<unknown>(`/stations/${id}`, { method: 'GET' })
  if (!isStationRecord(data)) {
    throw new ApiError(0, '詳細データの形式が不正です。API接続先を確認してください。', data)
  }
  return data
}

export async function createStation(body: StationUpsertRequest): Promise<StationRecord> {
  const data = await request<unknown>('/stations', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  if (!isStationRecord(data)) {
    throw new ApiError(0, '作成レスポンスの形式が不正です。', data)
  }
  return data
}

export async function updateStation(id: number, body: StationUpsertRequest): Promise<StationRecord> {
  const data = await request<unknown>(`/stations/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
  if (!isStationRecord(data)) {
    throw new ApiError(0, '更新レスポンスの形式が不正です。', data)
  }
  return data
}

export async function deleteStation(id: number): Promise<void> {
  await request<void>(`/stations/${id}`, { method: 'DELETE' })
}

export function isFieldErrorPayload(data: unknown): data is ApiFieldErrors {
  return typeof data === 'object' && data !== null
}
