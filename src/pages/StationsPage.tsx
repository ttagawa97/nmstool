import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import { ApiError, deleteStation, fetchStations, isFieldErrorPayload } from "../api";
import { useMeta } from "../meta";
import type { StationListResponse } from "../types";
import { StationSearchPanel } from "../components/stations/StationSearchPanel";
import { StationsTableSection } from "../components/stations/StationsTableSection";
import type { SearchFormState, SearchStats } from "../components/stations/types";

const PAGE_SIZE = 20;
const EMPTY_LIST: StationListResponse = {
  count: 0,
  next: null,
  previous: null,
  results: [],
};

function parseForm(searchParams: URLSearchParams): SearchFormState {
  return {
    system_name: searchParams.get("system_name") ?? "",
    species: searchParams.get("species") ?? "",
    station_type: searchParams.get("station_type") ?? "",
    guild_type: searchParams.get("guild_type") ?? "",
    guild_items: searchParams.getAll("guild_item"),
    good: searchParams.get("good") ?? "",
  };
}

export function StationsPage() {
  const { meta } = useMeta();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [form, setForm] = useState<SearchFormState>(() => parseForm(searchParams));
  const [data, setData] = useState<StationListResponse>(EMPTY_LIST);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchStats, setSearchStats] = useState<SearchStats | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; systemName: string } | null>(null);
  const queryKey = searchParams.toString();

  const currentPage = Math.max(Number(new URLSearchParams(queryKey).get("page") ?? "1") || 1, 1);
  const totalPages = Math.max(Math.ceil(data.count / PAGE_SIZE), 1);

  useEffect(() => {
    setForm(parseForm(new URLSearchParams(queryKey)));
  }, [queryKey]);

  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      setError(null);
      const startedAt = performance.now();
      try {
        const parsed = new URLSearchParams(queryKey);
        const response = await fetchStations({
          system_name: parsed.get("system_name") ?? undefined,
          species: parsed.get("species") ?? undefined,
          station_type: parsed.get("station_type") ?? undefined,
          guild_type: parsed.get("guild_type") ?? undefined,
          guild_item: parsed.getAll("guild_item"),
          good: parsed.get("good") ?? undefined,
          page: currentPage,
          page_size: PAGE_SIZE,
          ordering: "-updated_at",
        });
        if (active) {
          setData(response);
          setSearchStats({
            elapsedMs: Math.max(0, Math.round(performance.now() - startedAt)),
            count: response.count,
          });
        }
      } catch (e) {
        if (!active) return;
        setData(EMPTY_LIST);
        setSearchStats(null);
        if (e instanceof ApiError && e.status === 400 && isFieldErrorPayload(e.data)) {
          setError("検索条件が不正です。");
        } else {
          setError("一覧の取得に失敗しました。");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [currentPage, queryKey, reloadKey]);

  function updateForm<K extends keyof SearchFormState>(key: K, value: SearchFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function submitSearch() {
    const next = new URLSearchParams();
    if (form.system_name.trim()) next.set("system_name", form.system_name.trim());
    if (form.species) next.set("species", form.species);
    if (form.station_type) next.set("station_type", form.station_type);
    if (form.guild_type) next.set("guild_type", form.guild_type);
    if (form.good.trim()) next.set("good", form.good.trim());
    for (const code of form.guild_items) {
      next.append("guild_item", code);
    }
    next.set("page", "1");
    setSearchParams(next);
  }

  function clearSearch() {
    setForm({
      system_name: "",
      species: "",
      station_type: "",
      guild_type: "",
      guild_items: [],
      good: "",
    });
    setSearchParams(new URLSearchParams({ page: "1" }));
  }

  function goPage(nextPage: number) {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(nextPage));
    setSearchParams(next);
  }

  async function onDelete(id: number, systemName: string) {
    setDeleteTarget({ id, systemName });
  }

  async function onConfirmDelete() {
    if (!deleteTarget) return;

    try {
      await deleteStation(deleteTarget.id);
      setReloadKey((prev) => prev + 1);
    } catch {
      setError("削除に失敗しました。");
    } finally {
      setDeleteTarget(null);
    }
  }

  return (
    <Box
      sx={{
        maxWidth: 1280,
        mx: "auto",
        px: { xs: 2, md: 4 },
        py: { xs: 2, md: 4 },
      }}
    >
      <Stack spacing={2}>
        <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ xs: "flex-start", sm: "center" }}>
          <Typography variant="h4" component="h1" fontWeight={700}>
            宇宙ステーション一覧
          </Typography>
        </Stack>

        {error && <Alert severity="error">{error}</Alert>}

        <StationSearchPanel
          meta={meta}
          form={form}
          searchStats={searchStats}
          onUpdateForm={updateForm}
          onSubmitSearch={submitSearch}
          onClearSearch={clearSearch}
        />

        <StationsTableSection
          loading={loading}
          data={data}
          meta={meta}
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={PAGE_SIZE}
          locationSearch={location.search}
          createLink={`/stations/new${location.search}`}
          onDelete={onDelete}
          onPageChange={goPage}
        />
      </Stack>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>レコード削除</DialogTitle>
        <DialogContent>
          <DialogContentText>
            「{deleteTarget?.systemName?.trim() || "このレコード"}」を削除してもよいですか？
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>キャンセル</Button>
          <Button color="error" variant="contained" onClick={onConfirmDelete}>
            削除
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
