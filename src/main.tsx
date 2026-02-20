import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { CssBaseline } from '@mui/material'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import App from './App'
import './index.css'
import { MetaProvider } from './meta'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0f5d46',
    },
    secondary: {
      main: '#355f8a',
    },
    background: {
      default: '#e9efe9',
      paper: '#ffffff',
    },
  },
  shape: {
    borderRadius: 10,
  },
  typography: {
    fontFamily: ['Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'sans-serif'].join(','),
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background:
            'radial-gradient(circle at 15% 10%, rgba(102, 168, 132, 0.18), transparent 45%), radial-gradient(circle at 85% 0%, rgba(54, 120, 184, 0.12), transparent 35%), #e9efe9',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          border: '1px solid rgba(15, 93, 70, 0.12)',
        },
      },
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <MetaProvider>
          <App />
        </MetaProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
)
