import { create } from 'zustand'

export type SidebarView = 'surface' | 'design' | 'rendering' | 'scene' | 'camera' | 'animation' | 'presets'

interface SidebarState {
  activeView: SidebarView
  previousView: SidebarView
  setActiveView: (view: SidebarView) => void
  reset: () => void
}

export const useSidebarStore = create<SidebarState>((set, get) => ({
  activeView: 'surface',
  previousView: 'surface',
  setActiveView: (view) => set({ previousView: get().activeView, activeView: view }),
  reset: () => set({ activeView: 'surface', previousView: 'surface' }),
}))
