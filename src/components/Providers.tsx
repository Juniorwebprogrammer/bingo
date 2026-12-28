'use client';

import CssBaseline from '@mui/material/CssBaseline';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { Outfit } from 'next/font/google';
import type { ReactNode } from 'react';

const font = Outfit({ subsets: ['latin'] });

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#ffca28' },
    background: { default: '#0d0b24', paper: '#1a1740' },
  },
  typography: {
    fontFamily: font.style.fontFamily,
    button: { textTransform: 'none', fontWeight: 700 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundImage: 'radial-gradient(circle at 25% 20%, #2a2266, #0d0b24 60%)', minHeight: '100vh' },
      },
    },
  },
});

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
