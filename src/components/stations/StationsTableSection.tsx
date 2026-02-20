import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  CircularProgress,
  Fab,
  Pagination,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import type { MetaResponse, StationListResponse } from "../../types";
import { optionLabel, truncateText } from "../utils";

type Props = {
  loading: boolean;
  data: StationListResponse;
  meta: MetaResponse;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  locationSearch: string;
  createLink: string;
  onDelete: (id: number, systemName: string) => void;
  onPageChange: (page: number) => void;
};

export function StationsTableSection({
  loading,
  data,
  meta,
  currentPage,
  totalPages,
  pageSize,
  locationSearch,
  createLink,
  onDelete,
  onPageChange,
}: Props) {
  const columnTemplate = "180px 120px 130px 110px 1fr 1fr auto";

  function parseRecordInfo(value: string | null | undefined): string[] {
    if (!value) return [];
    const parts = value.split("-").map((part) => part.trim());
    if (parts.length !== 12) return [];
    if (!parts.every((part) => /^[0-9]{2}$/.test(part))) return [];
    return parts;
  }

  return (
    <Paper sx={{ p: { xs: 1.5, md: 2 } }}>
      <Stack spacing={2}>
        <Stack direction="row" justifyContent="flex-end">
          <Fab
            component={RouterLink}
            to={createLink}
            color="primary"
            size="medium"
            aria-label="新規作成"
            sx={{ fontSize: "1.5rem", lineHeight: 1, minHeight: 44, width: 44, height: 44 }}
          >
            ＋
          </Fab>
        </Stack>

        {loading && (
          <Stack py={6} alignItems="center" spacing={1.5}>
            <CircularProgress />
            <Typography variant="body2" color="text.secondary">
              読み込み中...
            </Typography>
          </Stack>
        )}

        {!loading && (
          <>
            <TableContainer>
              <Table size="small" sx={{ minWidth: 980 }}>
                <TableHead
                  sx={{
                    "& .MuiTableCell-head": {
                      backgroundColor: "primary.main",
                      color: "primary.contrastText",
                      fontWeight: 700,
                      borderBottom: "none",
                    },
                  }}
                >
                  <TableRow>
                    <TableCell colSpan={7} sx={{ p: 0 }}>
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: columnTemplate,
                          alignItems: "center",
                          py: 1.25,
                          "& > *": { px: 2, whiteSpace: "nowrap" },
                        }}
                      >
                        <span>星系名</span>
                        <span>種族</span>
                        <span>ステーション</span>
                        <span>ギルド</span>
                        <span>ギルド取扱品</span>
                        <span>販売品</span>
                        <Box component="span" sx={{ textAlign: "right" }}>
                          操作
                        </Box>
                      </Box>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody
                  sx={{
                    "& .MuiTableRow-root:nth-of-type(odd)": {
                      backgroundColor: "rgba(15, 93, 70, 0.04)",
                    },
                    "& .MuiTableRow-root:hover": {
                      backgroundColor: "rgba(15, 93, 70, 0.08)",
                    },
                  }}
                >
                  {data.results.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                        データがありません。
                      </TableCell>
                    </TableRow>
                  )}
                  {data.results.map((record) => {
                    const guildItemsText = truncateText(
                      record.guild_items
                        .map((code) => optionLabel(meta.guild_items, code))
                        .join(", "),
                      40,
                    );
                    const guildItemsFullText = record.guild_items
                      .map((code) => optionLabel(meta.guild_items, code))
                      .join(", ");
                    const goodsFullText = record.goods.join(", ");
                    const goodsText = truncateText(record.goods.join(", "), 40);
                    const recordGlyphCodes = parseRecordInfo(record.record_info);

                    return (
                      <TableRow key={record.id} hover>
                        <TableCell colSpan={7} sx={{ p: 0 }}>
                          <Box
                            sx={{
                              display: "grid",
                              gridTemplateColumns: columnTemplate,
                              alignItems: "center",
                              columnGap: 0,
                              py: 1.25,
                              borderBottom: "1px solid rgba(15, 93, 70, 0.12)",
                              "& > *": { px: 2 },
                            }}
                          >
                            <Tooltip title={record.system_name} placement="top-start">
                              <Box
                                component="span"
                                sx={{
                                  display: "inline-block",
                                  maxWidth: "100%",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                  verticalAlign: "bottom",
                                }}
                              >
                                {record.system_name}
                              </Box>
                            </Tooltip>
                            <span>{optionLabel(meta.species, record.species)}</span>
                            <span>{optionLabel(meta.station_types, record.station_type)}</span>
                            <span>{optionLabel(meta.guild_types, record.guild_type)}</span>
                            <Tooltip title={guildItemsFullText} placement="top-start">
                              <span>{guildItemsText}</span>
                            </Tooltip>
                            <Tooltip title={goodsFullText} placement="top-start">
                              <span>{goodsText}</span>
                            </Tooltip>
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Button
                                component={RouterLink}
                                to={`/stations/${record.id}${locationSearch}`}
                                size="small"
                                variant="outlined"
                              >
                                編集
                              </Button>
                              <Button
                                size="small"
                                color="error"
                                variant="contained"
                                onClick={() => onDelete(record.id, record.system_name)}
                              >
                                削除
                              </Button>
                            </Stack>
                          </Box>
                          <Box
                            sx={{
                              display: "grid",
                              gridTemplateColumns: "minmax(0, 1fr)",
                              px: 2,
                              py: 1,
                              alignItems: "center",
                            }}
                          >
                            <Typography variant="body2" sx={{ fontFamily: "monospace" }}>
                              {recordGlyphCodes.length === 0 ? (
                                "-"
                              ) : (
                                <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                                  {recordGlyphCodes.map((code, idx) => (
                                    <Box
                                      key={`${record.id}-${code}-${idx}`}
                                      component="img"
                                      src={`/gryph/glyph_${code}.png`}
                                      alt={`glyph ${code}`}
                                      sx={{ width: 28, height: 28, objectFit: "contain" }}
                                    />
                                  ))}
                                </Box>
                              )}
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              px={1}
              spacing={1.5}
            >
              <Typography variant="body2" color="text.secondary">
                {data.count} 件中 {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, data.count)} 件
              </Typography>
              <Pagination
                color="primary"
                page={currentPage}
                count={totalPages}
                onChange={(_, page) => onPageChange(page)}
                siblingCount={0}
                boundaryCount={1}
                showFirstButton
                showLastButton
                disabled={currentPage === 1 && totalPages === 1 && data.count === 0}
              />
            </Stack>
          </>
        )}
      </Stack>
    </Paper>
  );
}
