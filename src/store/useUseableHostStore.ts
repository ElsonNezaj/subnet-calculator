import { create } from "zustand";
import { calculateCidrFromMask, isSubnetmaskValid } from "../utils";
import { createJSONStorage, persist } from "zustand/middleware";

type UseableHostStore = {
  networkId: string;
  cidr: number | null;
  subnetMask: string;

  // STORE ACTIONS
  handleNetworkId: (value: string) => void;
  handleSubnetMask: (value: string) => void;
  handleCidr: (value: number) => void;
};

const useUseableHostStore = create<UseableHostStore>()(
  persist(
    (set) => ({
      cidr: null,
      networkId: "",
      subnetMask: "",

      handleCidr: (value: number) =>
        set(() => ({
          cidr: value,
        })),
      handleNetworkId: (value: string) =>
        set(() => ({
          networkId: value,
        })),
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
    }),
    {
      name: "usable-host",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export default useUseableHostStore;
