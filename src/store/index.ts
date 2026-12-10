import { create } from 'zustand';

interface AppUiState {
  title: string;
}

export const useAppStore = create<AppUiState>(() => ({
  title: 'The Journey of a URL',
}));
