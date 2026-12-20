import { create } from "zustand";
import { calculateSubnetMaskFromCidr, formAddressFromOctates } from "../utils";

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

const useNetworkStore = create<NetworkStore>()((set) => ({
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
      const octates = subnetMaskFromCidr?.split(".");
      const subnetmask = formAddressFromOctates(octates);
      set(() => ({
        cidr: value,
        subnetmask: subnetmask.slice(0, subnetmask.length - 1),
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
  handleSubnetMaskUpdate: (value: string) =>
    set(() => ({
      subnetmask: value,
    })),
}));

export default useNetworkStore;
