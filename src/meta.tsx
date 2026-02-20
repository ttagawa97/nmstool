import type { ReactNode } from 'react'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Backdrop, Box, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material'
import { fetchMeta } from './api'
import type { MetaResponse } from './types'

type MetaContextValue = {
  meta: MetaResponse
}

const MetaContext = createContext<MetaContextValue | null>(null)

export function MetaProvider({ children }: { children: ReactNode }) {
  const [meta, setMeta] = useState<MetaResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let active = true

    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchMeta()
        if (active) setMeta(data)
      } catch {
        if (active) setError('マスタ情報の取得に失敗しました。')
      } finally {
        if (active) setLoading(false)
      }
    })()

    return () => {
      active = false
    }
  }, [retryCount])

  const value = useMemo(() => {
    if (!meta) return null
    return { meta }
  }, [meta])

  if (loading) {
    return (
      <Stack minHeight="60vh" spacing={2} justifyContent="center" alignItems="center">
        <CircularProgress color="primary" />
        <Typography variant="body1">マスタ情報を読み込み中です...</Typography>
      </Stack>
    )
  }

  if (error || !value) {
    return (
      <Backdrop open sx={{ backgroundColor: 'rgba(22, 31, 24, 0.52)' }}>
        <Paper elevation={6} sx={{ width: 'min(460px, calc(100% - 32px))', p: 3 }}>
          <Typography variant="h6" gutterBottom>
            接続エラー
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {error ?? 'マスタ情報がありません。'}
          </Typography>
          <Box display="flex" justifyContent="flex-end">
            <Button variant="contained" onClick={() => setRetryCount((v) => v + 1)}>
              再試行
            </Button>
          </Box>
        </Paper>
      </Backdrop>
    )
  }

  return <MetaContext.Provider value={value}>{children}</MetaContext.Provider>
}

export function useMeta() {
  const ctx = useContext(MetaContext)
  if (!ctx) {
    throw new Error('useMeta must be used inside MetaProvider')
  }
  return ctx
}
