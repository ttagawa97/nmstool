import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import type { MetaResponse } from "../../types";
import type { SearchFormState, SearchStats } from "./types";

type Props = {
  meta: MetaResponse;
  form: SearchFormState;
  searchStats: SearchStats | null;
  onUpdateForm: <K extends keyof SearchFormState>(
    key: K,
    value: SearchFormState[K],
  ) => void;
  onSubmitSearch: () => void;
  onClearSearch: () => void;
};

export function StationSearchPanel({
  meta,
  form,
  searchStats,
  onUpdateForm,
  onSubmitSearch,
  onClearSearch,
}: Props) {
  return (
    <Paper
      sx={{
        p: { xs: 1.25, md: 1.5 },
        "& .MuiInputBase-input": { fontSize: "0.85rem" },
        "& .MuiInputLabel-root": { fontSize: "0.85rem" },
        "& .MuiSelect-select": { fontSize: "0.85rem" },
      }}
    >
      <Stack spacing={1}>
        <Box
          sx={{
            display: "flex",
            flexWrap: { xs: "wrap", lg: "nowrap" },
            gap: 1,
            alignItems: "center",
          }}
        >
          <TextField
            label="星系名"
            value={form.system_name}
            onChange={(e) => onUpdateForm("system_name", e.target.value)}
            size="small"
            sx={{
              minWidth: { xs: "100%", sm: 220 },
              flex: { xs: "1 1 100%", sm: "1 1 240px" },
            }}
          />

          <FormControl
            size="small"
            sx={{
              minWidth: 140,
              width: { xs: "calc(50% - 5px)", sm: 150 },
            }}
          >
            <InputLabel id="species-label">種族</InputLabel>
            <Select
              labelId="species-label"
              value={form.species}
              label="種族"
              onChange={(e) => onUpdateForm("species", e.target.value)}
            >
              <MenuItem value="">指定なし</MenuItem>
              {meta.species.map((item) => (
                <MenuItem key={item.code} value={item.code}>
                  {item.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl
            size="small"
            sx={{
              minWidth: 180,
              width: { xs: "calc(50% - 5px)", sm: 190 },
            }}
          >
            <InputLabel id="station-type-label">ステーションタイプ</InputLabel>
            <Select
              labelId="station-type-label"
              value={form.station_type}
              label="ステーションタイプ"
              onChange={(e) => onUpdateForm("station_type", e.target.value)}
            >
              <MenuItem value="">指定なし</MenuItem>
              {meta.station_types.map((item) => (
                <MenuItem key={item.code} value={item.code}>
                  {item.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl
            size="small"
            sx={{
              minWidth: 150,
              width: { xs: "calc(50% - 5px)", sm: 160 },
            }}
          >
            <InputLabel id="guild-type-label">ギルド種別</InputLabel>
            <Select
              labelId="guild-type-label"
              value={form.guild_type}
              label="ギルド種別"
              onChange={(e) => onUpdateForm("guild_type", e.target.value)}
            >
              <MenuItem value="">指定なし</MenuItem>
              {meta.guild_types.map((item) => (
                <MenuItem key={item.code} value={item.code}>
                  {item.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="販売品キーワード"
            value={form.good}
            onChange={(e) => onUpdateForm("good", e.target.value)}
            size="small"
            sx={{
              minWidth: { xs: "100%", sm: 220 },
              flex: { xs: "1 1 100%", lg: "0 0 240px" },
            }}
          />
        </Box>

        <Box>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            ギルド取扱品
          </Typography>
          <FormGroup
            row
            sx={{
              flexWrap: "nowrap",
              columnGap: 0.75,
              overflowX: "auto",
              pb: 0.5,
              whiteSpace: "nowrap",
            }}
          >
            {meta.guild_items.map((item) => {
              const checked = form.guild_items.includes(item.code);
              return (
                <FormControlLabel
                  key={item.code}
                  control={
                    <Checkbox
                      checked={checked}
                      onChange={(e) => {
                        if (e.target.checked) {
                          onUpdateForm("guild_items", [...form.guild_items, item.code]);
                          return;
                        }
                        onUpdateForm(
                          "guild_items",
                          form.guild_items.filter((code) => code !== item.code),
                        );
                      }}
                    />
                  }
                  label={item.label}
                  sx={{
                    mr: 1.25,
                    "& .MuiFormControlLabel-label": { fontSize: "0.82rem" },
                  }}
                />
              );
            })}
          </FormGroup>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button type="button" variant="contained" size="small" onClick={onSubmitSearch}>
            検索
          </Button>
          <Button type="button" variant="outlined" size="small" onClick={onClearSearch}>
            クリア
          </Button>
        </Stack>

        <Box display="flex" justifyContent="flex-end">
          <Typography variant="caption" color="text.secondary">
            {searchStats
              ? `検索時間: ${searchStats.elapsedMs} ms / 対象件数: ${searchStats.count} 件`
              : "検索時間: - ms / 対象件数: - 件"}
          </Typography>
        </Box>
      </Stack>
    </Paper>
  );
}
