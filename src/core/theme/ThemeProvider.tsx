import { useEffect, useState, type ReactNode } from 'react'
import { ThemeContext, type FontFamily, type FontSize, type Theme, type ThemeAccent } from './ThemeContext'

const readSetting = <T extends string>(key: string, options: readonly T[], fallback: T): T => {
    const stored = localStorage.getItem(key)
    return options.find((option) => option === stored) ?? fallback
}

const readCustomAccentColor = () => {
    const stored = localStorage.getItem('theme-custom-accent')
    return stored && /^#[\da-f]{6}$/i.test(stored) ? stored : '#0f7a53'
}

const getReadableForeground = (hexColor: string) => {
    const channels = hexColor.slice(1).match(/.{2}/g)?.map((channel) => parseInt(channel, 16) / 255)
    if (!channels || channels.length !== 3) {
        return '#ffffff'
    }

    const [red, green, blue] = channels.map((channel) =>
        channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    )
    const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue
    return luminance > 0.42 ? '#15231d' : '#ffffff'
}

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
    const [theme, setTheme] = useState<Theme>(() => {
        const stored = localStorage.getItem('theme') as Theme | null
        if (stored === 'dark' || stored === 'light') return stored
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    })
    const [accent, setAccent] = useState<ThemeAccent>(() =>
        readSetting('theme-accent', ['forest', 'ocean', 'violet', 'rose', 'amber', 'cyan', 'ruby', 'slate', 'coral', 'custom'], 'forest')
    )
    const [customAccentColorState, setCustomAccentColorState] = useState(readCustomAccentColor)
    const [fontSize, setFontSize] = useState<FontSize>(() => readSetting('theme-font-size', ['small', 'medium', 'large'], 'medium'))
    const [fontFamily, setFontFamily] = useState<FontFamily>(() =>
        readSetting('theme-font-family', ['modern', 'system', 'rounded', 'serif', 'mono'], 'modern')
    )

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)
        document.documentElement.setAttribute('data-accent', accent)
        document.documentElement.setAttribute('data-font-size', fontSize)
        document.documentElement.setAttribute('data-font-family', fontFamily)
        document.documentElement.style.setProperty('--custom-brand', customAccentColorState)
        document.documentElement.style.setProperty('--custom-brand-contrast', getReadableForeground(customAccentColorState))
        localStorage.setItem('theme', theme)
        localStorage.setItem('theme-accent', accent)
        localStorage.setItem('theme-custom-accent', customAccentColorState)
        localStorage.setItem('theme-font-size', fontSize)
        localStorage.setItem('theme-font-family', fontFamily)
    }, [theme, accent, customAccentColorState, fontSize, fontFamily])

    const toggleTheme = () => setTheme(prev => (prev === 'light' ? 'dark' : 'light'))
    const setCustomAccentColor = (color: string) => {
        if (/^#[\da-f]{6}$/i.test(color)) {
            setCustomAccentColorState(color)
            setAccent('custom')
        }
    }
    const resetAppearance = () => {
        setAccent('forest')
        setCustomAccentColorState('#0f7a53')
        setFontSize('medium')
        setFontFamily('modern')
    }

    return (
        <ThemeContext.Provider value={{
            theme,
            toggleTheme,
            accent,
            setAccent,
            customAccentColor: customAccentColorState,
            setCustomAccentColor,
            fontSize,
            setFontSize,
            fontFamily,
            setFontFamily,
            resetAppearance,
        }}>
            {children}
        </ThemeContext.Provider>
    )
}
