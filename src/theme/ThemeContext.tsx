import React, { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import { colors as lightColors, colorsDark, fonts, spacing, radius, fontSize, controlHeight } from '@config/theme';
import { getStoredThemeMode, setStoredThemeMode, type ThemeMode } from '@services/storage';

export type AppColors = typeof lightColors & Partial<typeof colorsDark>;

interface ThemeContextValue {
    colors: AppColors;
    isDark: boolean;
    themeMode: ThemeMode;
    setThemeMode: (mode: ThemeMode) => void;
    toggleTheme: () => void;
    fonts: typeof fonts;
    spacing: typeof spacing;
    radius: typeof radius;
    fontSize: typeof fontSize;
    controlHeight: typeof controlHeight;
}

const defaultValue: ThemeContextValue = {
    colors: lightColors as AppColors,
    isDark: false,
    themeMode: 'system',
    setThemeMode: () => {},
    toggleTheme: () => {},
    fonts,
    spacing,
    radius,
    fontSize,
    controlHeight,
};

const ThemeContext = createContext<ThemeContextValue>(defaultValue);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const systemScheme = useColorScheme();
    // Read once at mount (synchronous MMKV read, same as language) — a
    // user-picked 'light'/'dark' overrides the OS setting; 'system'
    // (the default, same as before this feature existed) follows it.
    const [themeMode, setThemeModeState] = useState<ThemeMode>(() => getStoredThemeMode());

    const isDark = themeMode === 'system' ? systemScheme === 'dark' : themeMode === 'dark';

    const setThemeMode = useCallback((mode: ThemeMode) => {
        setStoredThemeMode(mode);
        setThemeModeState(mode);
    }, []);

    // Home screen's toggle button — binary on purpose (light/dark), not a
    // three-way cycle through 'system': once someone taps it, they've
    // expressed an explicit preference, so it flips between the two
    // concrete modes from then on rather than looping back through
    // "follow OS" where the visual result wouldn't match the icon shown.
    const toggleTheme = useCallback(() => {
        setThemeMode(isDark ? 'light' : 'dark');
    }, [isDark, setThemeMode]);

    const value = useMemo<ThemeContextValue>(
        () => ({
            colors: (isDark ? colorsDark : lightColors) as AppColors,
            isDark,
            themeMode,
            setThemeMode,
            toggleTheme,
            fonts,
            spacing,
            radius,
            fontSize,
            controlHeight,
        }),
        [isDark, themeMode, setThemeMode, toggleTheme],
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useAppTheme = () => useContext(ThemeContext);
