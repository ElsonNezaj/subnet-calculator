import { create } from "zustand";
import {
  calculateSubnetMaskFromCidr,
  formAddressFromOctates,
  isCidrValid,
} from "../utils";

// No grey here: the visualizer uses it for free space
const SUBNET_COLORS = [
  "#2563eb",
  "#ea580c",
  "#16a34a",
  "#9333ea",
  "#dc2626",
  "#0891b2",
  "#ca8a04",
  "#db2777",
];

export type Subnet = {
  id: number;
  name: string;
  neededHosts: number | null;
  color: string;
};

type EditableKey = Exclude<keyof Subnet, "id">;

export type EditData = {
  id: number;
  key: EditableKey;
  value: Subnet[EditableKey];
};

export type VisualizationTableData = {
  id: number;
  startIp: string;
  firstRangeIp: string;
  lastRangeIp: string;
  broadcastIp: string;
  nextStartIp: string;
  rowPrefix: number;
  freeHosts: number;
  neededHosts: number | null;
  color: string;
  name: string;
};

type VisualisationStore = {
  networkId: string;
  cidr: number | null;
  subnetMask: string;
  subnets: Subnet[];

  handleNetworkId: (value: string) => void;
  handleCidr: (value: number | null) => void;
  handleSubnetCreate: () => void;
  handleSubnetDelete: (id: number) => void;
  handleSubnetEdit: <K extends EditableKey>(
    id: number,
    key: K,
    value: Subnet[K],
  ) => void;
};

const useVisualisationStore = create<VisualisationStore>((set) => ({
  cidr: null,
  networkId: "",
  subnets: [],
  subnetMask: "",

  handleNetworkId: (value: string) =>
    set(() => ({
      networkId: value,
    })),
  handleCidr: (value: null | number) => {
    if (value && isCidrValid(value)) {
      const subnetMask = formAddressFromOctates(
        calculateSubnetMaskFromCidr(value)?.split(".") ?? [],
      );
      set(() => ({
        subnetMask: subnetMask,
        cidr: value,
      }));
    }
    set(() => ({
      cidr: value,
    }));
  },
  handleSubnetCreate: () =>
    set((s) => {
      const lastId = s.subnets.at(-1)?.id ?? 0;
      const newSubnet: Subnet = {
        id: lastId + 1,
        color: SUBNET_COLORS[lastId % SUBNET_COLORS.length],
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
        item.id === id ? { ...item, [key]: value } : item,
      ),
    })),
}));

export default useVisualisationStore;
