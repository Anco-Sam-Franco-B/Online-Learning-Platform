import { create } from 'zustand';

const useUIStore = create((set) => ({
  sidebarOpen: false,
  darkMode: false,

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  toggleDarkMode: () =>
    set((state) => {
      const newDarkMode = !state.darkMode;
      if (newDarkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('darkMode', newDarkMode);
      return { darkMode: newDarkMode };
    }),

  initTheme: () => {
    const saved = localStorage.getItem('darkMode') === 'true';
    if (saved) {
      document.documentElement.classList.add('dark');
    }
    return { darkMode: saved };
  },
}));

export default useUIStore;
