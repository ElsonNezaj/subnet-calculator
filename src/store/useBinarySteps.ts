import { create } from "zustand";
import { calculateSubnetMaskFromCidr, formAddressFromOctates } from "../utils";

type BinaryStepsStore = {
  ipAddress: string;
  cidr: number | null;
  subnetMask: string;

  handleIpAddress: (value: string) => void;
  handleCidr: (value: number | null) => void;
};

const useBinaryStepsStore = create<BinaryStepsStore>()((set) => ({
  cidr: null,
  ipAddress: "",
  subnetMask: "",

  handleIpAddress: (value: string) =>
    set(() => ({
      ipAddress: value,
    })),
  handleCidr: (value: number | null) => {
    if (value === null) {
      set(() => ({
        cidr: null,
        subnetMask: "",
      }));
      return;
    }
    const binarySubnetMask = calculateSubnetMaskFromCidr(value);
    const subnetMask =
      binarySubnetMask && formAddressFromOctates(binarySubnetMask?.split("."));
    if (subnetMask) {
      set(() => ({
        subnetMask: subnetMask,
        cidr: value,
      }));
    } else {
      set(() => ({
        cidr: value,
      }));
    }
  },
}));

export default useBinaryStepsStore;
