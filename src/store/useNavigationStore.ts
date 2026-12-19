import { create } from "zustand";

type NavigationStore = {
  currentTab: string;

  // Store actions
  handleTabSelect: (value: string) => void;
};

const useNavigationStore = create<NavigationStore>()((set) => ({
  currentTab: "network",
  handleTabSelect: (value: string) =>
    set(() => ({
      currentTab: value,
    })),
}));

export default useNavigationStore;
