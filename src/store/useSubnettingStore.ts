import { create } from "zustand";
import { calculateSubnetMaskFromCidr } from "../utils";

type SubnettingStore = {
  networkId: string;
  subnetMask: string;
  cidr: number | null;
  requestedSubnetSize: number | null;
  totalSubnetSize: number | null;

  // STORE ACTIONS //
  handleNetworkdId: (value: string) => void;
  // handleSubnetMask: (value: string) => void;
  handleCidr: (value: number | null) => void;
  handleRequestedSubnetSize: (value: number | null) => void;
};

const useSubnettingStore = create<SubnettingStore>()((set) => ({
  cidr: null,
  networkId: "",
  requestedSubnetSize: null,
  subnetMask: "",
  totalSubnetSize: null,

  handleCidr: (value: number | null) => {
    if (value === null) {
      set(() => ({
        cidr: null,
        subnetMask: "",
      }));
      return;
    }
    const subnetMask = calculateSubnetMaskFromCidr(value);
    if (subnetMask) {
      set(() => ({
        cidr: value,
        subnetMask: subnetMask,
      }));
    }
  },

  handleNetworkdId: (value: string) => {
    set(() => ({
      networkId: value,
    }));
  },
  handleRequestedSubnetSize: (value: number | null) => {
    if (value === null) {
      set(() => ({
        requestedSubnetSize: null,
        totalSubnetSize: null,
      }));
    }
  },
}));

export default useSubnettingStore;
