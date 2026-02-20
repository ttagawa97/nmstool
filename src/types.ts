export type Option = {
  code: string
  label: string
}

export type MetaResponse = {
  species: Option[]
  station_types: Option[]
  guild_types: Option[]
  guild_items: Option[]
}

export type StationRecord = {
  id: number
  system_name: string
  species: string
  station_type: string
  guild_type: string
  guild_items: string[]
  goods: string[]
  record_info?: string | null
  created_at: string
  updated_at: string
}

export type StationUpsertRequest = {
  system_name: string
  species: string
  station_type: string
  guild_type: string
  guild_items: string[]
  goods_text: string
  record_info: string
}

export type StationListResponse = {
  count: number
  next: string | null
  previous: string | null
  results: StationRecord[]
}

export type StationSearchParams = {
  system_name?: string
  species?: string
  station_type?: string
  guild_type?: string
  guild_item?: string[]
  good?: string
  page?: number
  page_size?: number
  ordering?: '-updated_at' | 'updated_at' | 'system_name' | '-system_name'
}

export type ApiFieldErrors = Record<string, string[]>
