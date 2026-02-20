export type SearchFormState = {
  system_name: string;
  species: string;
  station_type: string;
  guild_type: string;
  guild_items: string[];
  good: string;
};

export type SearchStats = {
  elapsedMs: number;
  count: number;
};
