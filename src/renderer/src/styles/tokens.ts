export const tokens = {
  colors: {
    walnut: '#191513',
    walnutSecondary: '#231D19',
    oak: '#BF9361',
    oakHover: '#CEA674',
    creamText: '#F1E5D3',
    moss: '#7FA678',
    clay: '#BC6F5F'
  },
  light: {
    bg: '#F2ECE4',
    bgSecondary: '#EFE5D8',
    bgTertiary: '#E8DDD0',
    textPrimary: '#3D342C',
    textSecondary: '#6B5D4F',
    textMuted: '#958575',
    border: '#D4C4B0',
    borderSoft: '#E2D6C6',
    accent: '#F0A030',
    accentHover: '#F5A623',
    accentStrong: '#E09420',
    success: '#5A8F52',
    danger: '#C45C4A',
    iconPrimary: '#6B5340',
    iconSecondary: '#A08872',
    overlayBackdrop: 'rgba(45, 36, 28, 0.28)'
  },
  dark: {
    bg: '#191513',
    bgSecondary: '#231D19',
    bgTertiary: '#2D2520',
    textPrimary: '#F1E5D3',
    textSecondary: '#D0BFAB',
    textMuted: '#A89580',
    border: '#5A4A3F',
    borderSoft: '#463A32',
    accent: '#BF9361',
    accentHover: '#CEA674',
    accentStrong: '#D9B186',
    success: '#7FA678',
    danger: '#BC6F5F',
    iconPrimary: '#DDC59B',
    iconSecondary: '#9A8168',
    overlayBackdrop: 'rgba(8, 6, 5, 0.45)'
  },
  fonts: {
    display: "'Cormorant Garamond', 'Times New Roman', serif",
    body: "'Inter', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', Consolas, monospace"
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    base: 16,
    lg: 20,
    xl: 24,
    '2xl': 32,
    '3xl': 40,
    '4xl': 48
  },
  radius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    '2xl': 20
  },
  shadows: {
    sm: '0 2px 8px rgba(0, 0, 0, 0.12)',
    md: '0 4px 14px rgba(0, 0, 0, 0.16)',
    lg: '0 8px 24px rgba(0, 0, 0, 0.2)',
    xl: '0 12px 32px rgba(0, 0, 0, 0.24)',
    crayon: '0 2px 8px rgba(0, 0, 0, 0.12)',
    crayonLg: '0 4px 14px rgba(0, 0, 0, 0.16)',
    crayonHover: '0 4px 14px rgba(0, 0, 0, 0.16)',
    paper: '0 2px 8px rgba(0, 0, 0, 0.12)',
    paperLg: '0 8px 24px rgba(0, 0, 0, 0.2)'
  }
} as const

export type ThemeMode = 'light' | 'dark' | 'system'
export type ThemeTokens = typeof tokens
