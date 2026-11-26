import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

export type EditorFontSize = 12 | 13 | 14 | 16;

interface SettingsState {
  editorFontSize: EditorFontSize;
  isSettingsLoaded: boolean;
  loadSettings: () => Promise<void>;
  setEditorFontSize: (size: EditorFontSize) => Promise<void>;
}

const FONT_SIZE_KEY = 'editorFontSize';

export const useSettingsStore = create<SettingsState>((set) => ({
  editorFontSize: 13,
  isSettingsLoaded: false,
  loadSettings: async () => {
    try {
      const saved = await SecureStore.getItemAsync(FONT_SIZE_KEY);
      const parsed = saved ? Number(saved) : 13;
      const validSize: EditorFontSize =
        parsed === 12 || parsed === 13 || parsed === 14 || parsed === 16 ? parsed : 13;
      set({ editorFontSize: validSize, isSettingsLoaded: true });
    } catch {
      set({ isSettingsLoaded: true });
    }
  },
  setEditorFontSize: async (size) => {
    set({ editorFontSize: size });
    await SecureStore.setItemAsync(FONT_SIZE_KEY, String(size));
  },
}));
