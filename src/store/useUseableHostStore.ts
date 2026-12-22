import { create } from "zustand";
import {
  calculateCidrFromMask,
  calculateSubnetMaskFromCidr,
  formAddressFromOctates,
  isSubnetmaskValid,
  SUBNETMASK_BY_CLASS,
} from "../utils";
import { createJSONStorage, persist } from "zustand/middleware";

type UseableHostStore = {
  networkId: string;
  cidr: number | null;
  subnetMask: string;

  // STORE ACTIONS
  handleNetworkId: (value: string) => void;
  handleSubnetMask: (value: string) => void;
  handleCidr: (value: number | null) => void;
};

const getDefaultSubnetMask = (ipAddress: string) => {
  let defaultSubnetMask = "";
  const firstOctate = Number(ipAddress.split(".")[0]);
  if (firstOctate >= 1 && firstOctate <= 126) {
    defaultSubnetMask = SUBNETMASK_BY_CLASS["a"];
  } else if (firstOctate >= 128 && firstOctate <= 191) {
    defaultSubnetMask = SUBNETMASK_BY_CLASS["b"];
  } else if (firstOctate >= 192 && firstOctate <= 223) {
    defaultSubnetMask = SUBNETMASK_BY_CLASS["c"];
  }
  return defaultSubnetMask;
};

const useUseableHostStore = create<UseableHostStore>()(
  persist(
    (set) => ({
      cidr: null,
      networkId: "",
      subnetMask: "",

      handleCidr: (value: number | null) => {
        if (value === null) {
          set(() => ({ cidr: null, subnetMask: "" }));
          return;
        }
        const subnetMaskFromCidr = calculateSubnetMaskFromCidr(value);
        if (subnetMaskFromCidr) {
          const octates = subnetMaskFromCidr.split(".");
          const subnetMask = formAddressFromOctates(octates);
          set(() => ({
            cidr: value,
            subnetMask: subnetMask,
          }));
        }
        // ADD ERROR CALLBACK //
      },

      handleSubnetMask: (value: string) => {
        if (isSubnetmaskValid(value)) {
          const cidr = calculateCidrFromMask(value);
          set(() => ({
            cidr: cidr,
            subnetMask: value,
          }));
        } else {
          set(() => ({
            subnetMask: value,
          }));
        }
      },
      handleNetworkId: (value: string) => {
        if (value === "") {
          set(() => ({
            cidr: null,
            subnetMask: "",
            networkId: value,
          }));
          return;
        }
        const defaultSubnetMask = getDefaultSubnetMask(value);
        if (isSubnetmaskValid(defaultSubnetMask)) {
          const cidr = calculateCidrFromMask(defaultSubnetMask);
          set(() => ({
            cidr: cidr,
            subnetMask: defaultSubnetMask,
            networkId: value,
          }));
        } else {
          set(() => ({
            networkId: value,
          }));
        }
      },
    }),
    {
      name: "usable-host",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);

export default useUseableHostStore;
