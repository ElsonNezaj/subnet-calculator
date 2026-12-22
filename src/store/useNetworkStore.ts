import { create } from "zustand";
import {
  calculateCidrFromMask,
  calculateSubnetMaskFromCidr,
  formAddressFromOctates,
  isSubnetmaskValid,
} from "../utils";
import { createJSONStorage, persist } from "zustand/middleware";

type NetworkStore = {
  ipAddress: string;
  subnetmask: string;
  cidr: number | null;
  isThrowingError: boolean;
  error: ErrorMessage | undefined;

  // Store Actions
  handleIpAddressUpdate: (value: string) => void;
  handleSubnetMaskUpdate: (value: string) => void;
  handleCidrUpdate: (value: number | null) => void;
};

export type ErrorMessage = {
  cause: string;
  errorMessage: string;
};

const useNetworkStore = create<NetworkStore>()(
  persist(
    (set) => ({
      cidr: null,
      ipAddress: "",
      subnetmask: "",
      isThrowingError: false,
      error: undefined,

      handleCidrUpdate: (value: number | null) => {
        if (value === null) {
          set(() => ({ cidr: null, subnetmask: "" }));
          return;
        }
        const subnetMaskFromCidr = calculateSubnetMaskFromCidr(value);
        if (subnetMaskFromCidr) {
          const octates = subnetMaskFromCidr.split(".");
          const subnetmask = formAddressFromOctates(octates);
          set(() => ({
            cidr: value,
            subnetmask,
          }));
        } else {
          set(() => ({
            isThrowingError: true,
            error: {
              cause: "cidr",
              errorMessage:
                "Subnet mask nuk u gjet prej cidr. Kontrolloni cidr dhe provoni perseri",
            },
          }));
        }
      },
      handleIpAddressUpdate: (value: string) => {
        set(() => ({
          ipAddress: value,
        }));
      },
      handleSubnetMaskUpdate: (value: string) => {
        if (isSubnetmaskValid(value)) {
          const cidr = calculateCidrFromMask(value);
          set(() => ({
            subnetmask: value,
            cidr: cidr,
          }));
        } else {
          set(() => ({
            subnetmask: value,
          }));
        }
      },
    }),
    {
      name: "network-broadcast",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);

export default useNetworkStore;
