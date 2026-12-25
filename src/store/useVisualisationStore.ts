import { create } from "zustand";
// import { isCidrValid } from "../utils";

type Subnet = {
  id: number;
  name: string;
  neededHosts: number | null;
  color: string;
};

type EditableKey = Exclude<keyof Subnet, "id">;

type VisualisationStore = {
  networkId: string;
  cidr: number | null;
  subnets: Subnet[];

  handleNetworkId: (value: string) => void;
  handleCidr: (value: number | null) => void;
  handleSubnetCreate: () => void;
  handleSubnetDelete: (id: number) => void;
  handleSubnetEdit: <K extends EditableKey>(
    id: number,
    key: K,
    value: Subnet[K]
  ) => void;
};

const useVisualisationStore = create<VisualisationStore>((set) => ({
  cidr: null,
  networkId: "",
  subnets: [],

  handleNetworkId: (value: string) =>
    set(() => ({
      networkId: value,
    })),
  handleCidr: (value: null | number) => {
    set(() => ({
      cidr: value,
    }));
  },
  handleSubnetCreate: () =>
    set((s) => {
      const lastId = s.subnets.at(-1)?.id ?? 0;
      const newSubnet: Subnet = {
        id: lastId + 1,
        color: "",
        name: "",
        neededHosts: null,
      };
      return {
        subnets: [...s.subnets, newSubnet],
      };
    }),
  handleSubnetDelete: (id: number) =>
    set((s) => {
      const newSubnets = s.subnets.filter((item) => item.id !== id);
      return {
        subnets: newSubnets,
      };
    }),
  handleSubnetEdit: (id, key, value) =>
    set((s) => ({
      subnets: s.subnets.map((item) =>
        item.id === id ? { ...item, [key]: value } : item
      ),
    })),
}));

export default useVisualisationStore;
