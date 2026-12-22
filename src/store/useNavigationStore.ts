import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type NavigationStore = {
  currentTab: string;

  // Store actions
  handleTabSelect: (value: string) => void;
};

const useNavigationStore = create<NavigationStore>()(
  persist(
    (set) => ({
      currentTab: "network",
      handleTabSelect: (value: string) =>
        set(() => ({
          currentTab: value,
        })),
    }),
    { name: "navigation", storage: createJSONStorage(() => sessionStorage) },
  ),
);

export default useNavigationStore;
