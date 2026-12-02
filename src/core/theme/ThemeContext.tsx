import { createContext } from 'react'

export type Theme = 'light' | 'dark'
export type ThemeAccent = 'forest' | 'ocean' | 'violet' | 'rose' | 'amber' | 'cyan' | 'ruby' | 'slate' | 'coral' | 'custom'
export type FontSize = 'small' | 'medium' | 'large'
export type FontFamily = 'modern' | 'system' | 'rounded' | 'serif' | 'mono'

interface ThemeContextType {
    theme: Theme
    toggleTheme: () => void
    accent: ThemeAccent
    setAccent: (accent: ThemeAccent) => void
    customAccentColor: string
    setCustomAccentColor: (color: string) => void
    fontSize: FontSize
    setFontSize: (fontSize: FontSize) => void
    fontFamily: FontFamily
    setFontFamily: (fontFamily: FontFamily) => void
    resetAppearance: () => void
}

export const ThemeContext = createContext<ThemeContextType>({
    theme: 'light',
    toggleTheme: () => {},
    accent: 'forest',
    setAccent: () => {},
    customAccentColor: '#0f7a53',
    setCustomAccentColor: () => {},
    fontSize: 'medium',
    setFontSize: () => {},
    fontFamily: 'modern',
    setFontFamily: () => {},
    resetAppearance: () => {},
})
