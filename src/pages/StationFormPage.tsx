import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link as RouterLink, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  FormGroup,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import {
  ApiError,
  createStation,
  deleteStation,
  fetchStation,
  isFieldErrorPayload,
  updateStation,
} from '../api'
import { useMeta } from '../meta'
import type { ApiFieldErrors, StationUpsertRequest } from '../types'
import { normalizeGoodsPreview } from '../components/utils'

type FormValues = StationUpsertRequest

const PETROGLYPH_DIGITS = 12
const PETROGLYPH_CODES = Array.from({ length: 16 }, (_, idx) => String(idx + 1).padStart(2, '0'))
const EMPTY_PETROGLYPH = Array.from({ length: PETROGLYPH_DIGITS }, () => '')
const PETROGLYPH_OPTIONS = PETROGLYPH_CODES.map((code) => ({
  code,
  imagePath: `/gryph/glyph_${code}.png`,
}))

function parseRecordInfo(recordInfo: string): string[] {
  if (!recordInfo) return [...EMPTY_PETROGLYPH]

  const parts = recordInfo.split('-').map((part) => part.trim())
  if (parts.length !== PETROGLYPH_DIGITS) return [...EMPTY_PETROGLYPH]

  return parts.map((part) => (PETROGLYPH_CODES.includes(part) ? part : ''))
}

function serializeRecordInfo(parts: string[]): string {
  if (parts.length !== PETROGLYPH_DIGITS) return EMPTY_PETROGLYPH.join('-')
  return parts.map((part) => (PETROGLYPH_CODES.includes(part) ? part : '')).join('-')
}

function isCompleteRecordInfo(recordInfo: string): boolean {
  return parseRecordInfo(recordInfo).every((part) => PETROGLYPH_CODES.includes(part))
}

function fieldMessage(errors: ApiFieldErrors, key: string): string | undefined {
  const value = errors[key]
  if (!value || value.length === 0) return undefined
  return value[0]
}

export function StationFormPage() {
  const { meta } = useMeta()
  const navigate = useNavigate()
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const isEdit = Boolean(id)

  const [loading, setLoading] = useState(isEdit)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      system_name: '',
      species: '',
      station_type: '',
      guild_type: '',
      guild_items: [],
      goods_text: '',
      record_info: '',
    },
  })

  useEffect(() => {
    if (!isEdit || !id) return

    let active = true

    ;(async () => {
      setLoading(true)
      setSubmitError(null)
      try {
        const station = await fetchStation(Number(id))
        if (!active) return
        reset({
          system_name: station.system_name,
          species: station.species,
          station_type: station.station_type,
          guild_type: station.guild_type,
          guild_items: station.guild_items,
          goods_text: station.goods.join(', '),
          record_info: station.record_info ?? '',
        })
      } catch {
        if (active) setSubmitError('データの取得に失敗しました。')
      } finally {
        if (active) setLoading(false)
      }
    })()

    return () => {
      active = false
    }
  }, [id, isEdit, reset])

  const goodsText = watch('goods_text')
  const recordInfo = watch('record_info')
  const goodsPreview = useMemo(() => normalizeGoodsPreview(goodsText ?? ''), [goodsText])

  async function onSubmit(values: FormValues) {
    setSubmitError(null)

    const payload: StationUpsertRequest = {
      system_name: values.system_name.trim(),
      species: values.species,
      station_type: values.station_type,
      guild_type: values.guild_type,
      guild_items: values.guild_items ?? [],
      goods_text: values.goods_text,
      record_info: values.record_info,
    }

    try {
      if (isEdit && id) {
        await updateStation(Number(id), payload)
      } else {
        await createStation(payload)
      }
      const qs = searchParams.toString()
      navigate(`/stations${qs ? `?${qs}` : ''}`)
    } catch (e) {
      if (e instanceof ApiError && e.status === 400 && isFieldErrorPayload(e.data)) {
        const apiErrors = e.data as ApiFieldErrors
        const mapping: Array<keyof FormValues> = [
          'system_name',
          'species',
          'station_type',
          'guild_type',
          'guild_items',
          'goods_text',
          'record_info',
        ]

        for (const key of mapping) {
          const msg = fieldMessage(apiErrors, key)
          if (msg) {
            setError(key, { type: 'server', message: msg })
          }
        }

        const nonField = fieldMessage(apiErrors, 'non_field_errors')
        if (nonField) {
          setSubmitError(nonField)
        }
      } else {
        setSubmitError('保存に失敗しました。')
      }
    }
  }

  async function onDelete() {
    if (!isEdit || !id) return
    if (!window.confirm('このレコードを削除しますか？')) return

    try {
      await deleteStation(Number(id))
      const qs = searchParams.toString()
      navigate(`/stations${qs ? `?${qs}` : ''}`)
    } catch {
      setSubmitError('削除に失敗しました。')
    }
  }

  function onCancel() {
    const qs = searchParams.toString()
    navigate(`/stations${qs ? `?${qs}` : ''}`)
  }

  return (
    <Box sx={{ maxWidth: 980, mx: 'auto', px: { xs: 2, md: 4 }, py: { xs: 2, md: 4 } }}>
      <Stack spacing={2.5}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }}>
          <Typography variant="h4" component="h1" fontWeight={700}>
            {isEdit ? 'ステーション編集' : 'ステーション新規登録'}
          </Typography>
          <Button
            component={RouterLink}
            to={`/stations${searchParams.toString() ? `?${searchParams.toString()}` : ''}`}
            variant="outlined"
          >
            一覧へ戻る
          </Button>
        </Stack>

        {loading && (
          <Stack py={8} alignItems="center" spacing={1.5}>
            <CircularProgress />
            <Typography variant="body2" color="text.secondary">
              読み込み中...
            </Typography>
          </Stack>
        )}

        {!loading && (
          <Paper component="form" sx={{ p: { xs: 2, md: 3 } }} onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2.5}>
              {submitError && <Alert severity="error">{submitError}</Alert>}

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                  gap: 2,
                }}
              >
                <TextField
                  label="星系名"
                  fullWidth
                  error={Boolean(errors.system_name)}
                  helperText={errors.system_name?.message}
                  {...register('system_name', {
                    required: '星系名は必須です。',
                    validate: (value) => {
                      const trimmed = value.trim()
                      if (trimmed.length < 1 || trimmed.length > 100) {
                        return '星系名は1〜100文字で入力してください。'
                      }
                      return true
                    },
                  })}
                />

                <Controller
                  name="species"
                  control={control}
                  rules={{ required: '種族は必須です。' }}
                  render={({ field }) => (
                    <TextField
                      select
                      label="種族"
                      fullWidth
                      value={field.value}
                      onChange={field.onChange}
                      error={Boolean(errors.species)}
                      helperText={errors.species?.message}
                    >
                      <MenuItem value="">選択してください</MenuItem>
                      {meta.species.map((item) => (
                        <MenuItem key={item.code} value={item.code}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <Controller
                  name="station_type"
                  control={control}
                  rules={{ required: 'ステーションタイプは必須です。' }}
                  render={({ field }) => (
                    <TextField
                      select
                      label="ステーションタイプ"
                      fullWidth
                      value={field.value}
                      onChange={field.onChange}
                      error={Boolean(errors.station_type)}
                      helperText={errors.station_type?.message}
                    >
                      <MenuItem value="">選択してください</MenuItem>
                      {meta.station_types.map((item) => (
                        <MenuItem key={item.code} value={item.code}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />

                <Controller
                  name="guild_type"
                  control={control}
                  rules={{ required: 'ギルド種別は必須です。' }}
                  render={({ field }) => (
                    <TextField
                      select
                      label="ギルド種別"
                      fullWidth
                      value={field.value}
                      onChange={field.onChange}
                      error={Boolean(errors.guild_type)}
                      helperText={errors.guild_type?.message}
                    >
                      <MenuItem value="">選択してください</MenuItem>
                      {meta.guild_types.map((item) => (
                        <MenuItem key={item.code} value={item.code}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Box>

              <TextField
                label="販売品（カンマ区切り）"
                fullWidth
                error={Boolean(errors.goods_text)}
                helperText={errors.goods_text?.message}
                {...register('goods_text')}
              />

              <Typography variant="body2" color="text.secondary">
                解釈される販売品: {goodsPreview.length === 0 ? '（なし）' : goodsPreview.join(' / ')}
              </Typography>

              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  ペトログリフ（12桁）
                </Typography>
                <Controller
                  name="record_info"
                  control={control}
                  rules={{
                    validate: (value) => {
                      if (!isCompleteRecordInfo(value)) {
                        return '12桁すべてのペトログリフを選択してください。'
                      }
                      return true
                    },
                  }}
                  render={({ field }) => {
                    const parts = parseRecordInfo(field.value ?? '')

                    return (
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: {
                            xs: 'repeat(3, minmax(0, 1fr))',
                            sm: 'repeat(4, minmax(0, 1fr))',
                            md: 'repeat(6, minmax(0, 1fr))',
                          },
                          gap: 1,
                        }}
                      >
                        {parts.map((value, idx) => (
                          <TextField
                            key={`record_info_${idx + 1}`}
                            select
                            size="small"
                            label={`${idx + 1}桁目`}
                            value={value}
                            onChange={(e) => {
                              const nextParts = [...parts]
                              nextParts[idx] = e.target.value
                              field.onChange(serializeRecordInfo(nextParts))
                            }}
                          >
                            <MenuItem value="">未選択</MenuItem>
                            {PETROGLYPH_OPTIONS.map((option) => (
                              <MenuItem key={option.code} value={option.code}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Box
                                    component="img"
                                    src={option.imagePath}
                                    alt={`glyph ${option.code}`}
                                    sx={{ width: 24, height: 24, objectFit: 'contain' }}
                                  />
                                  <span>{option.code}</span>
                                </Box>
                              </MenuItem>
                            ))}
                          </TextField>
                        ))}
                      </Box>
                    )
                  }}
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  記録情報: {parseRecordInfo(recordInfo ?? '').map((part) => part || '??').join('-')}
                </Typography>
                {errors.record_info && (
                  <Typography variant="caption" color="error">
                    {errors.record_info.message as string}
                  </Typography>
                )}
              </Box>

              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  ギルド取扱品
                </Typography>
                <Controller
                  name="guild_items"
                  control={control}
                  render={({ field }) => {
                    const values = field.value ?? []
                    return (
                      <FormGroup row sx={{ columnGap: 2 }}>
                        {meta.guild_items.map((item) => {
                          const checked = values.includes(item.code)
                          return (
                            <FormControlLabel
                              key={item.code}
                              label={item.label}
                              control={
                                <Checkbox
                                  checked={checked}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      field.onChange([...values, item.code])
                                      return
                                    }
                                    field.onChange(values.filter((code) => code !== item.code))
                                  }}
                                />
                              }
                            />
                          )
                        })}
                      </FormGroup>
                    )
                  }}
                />
                {errors.guild_items && (
                  <Typography variant="caption" color="error">
                    {errors.guild_items.message as string}
                  </Typography>
                )}
              </Box>

              <Stack direction="row" spacing={1.25}>
                <Button type="submit" variant="contained" disabled={isSubmitting}>
                  保存
                </Button>
                <Button type="button" variant="outlined" onClick={onCancel}>
                  キャンセル
                </Button>
                {isEdit && (
                  <Button type="button" color="error" variant="contained" onClick={onDelete}>
                    削除
                  </Button>
                )}
              </Stack>
            </Stack>
          </Paper>
        )}
      </Stack>
    </Box>
  )
}
