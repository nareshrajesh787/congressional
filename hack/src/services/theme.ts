import { Preferences } from '@capacitor/preferences';

export const ThemeService = {
  async getTheme(): Promise<string> {
    const { value } = await Preferences.get({ key: 'theme' });
    return value || 'auto';
  },

  async setTheme(theme: string): Promise<void> {
    await Preferences.set({ key: 'theme', value: theme });
    this.applyTheme(theme);
  },

  applyTheme(themePreference: string): void {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = themePreference === 'dark' || (themePreference === 'auto' && prefersDark);
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  },

  async initializeTheme(): Promise<void> {
    const theme = await this.getTheme();
    this.applyTheme(theme);
  }
}; 