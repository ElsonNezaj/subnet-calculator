// CONSTANTS

export const SUBNETMASK_VALID_VALUES = [
  0, 128, 192, 224, 240, 248, 252, 254, 255,
];

// UTILS FUNCTIONS

export const convertDecimalToBinary = (number: number): string => {
  const binary = number.toString(2).padStart(8, "0");
  return binary;
};

export const convertBinaryToDecimal = (binary: string): number => {
  let number = 0;
  for (let index = 0; index < binary.length; index++) {
    const currentPower = binary.length - index - 1;
    if (binary[index] === "1") {
      number = number + 2 ** currentPower;
    }
  }
  return number;
};

export const formAddressFromOctates = (octates: string[]): string => {
  let ipAddress = "";

  octates.forEach((octate) => {
    const decimalValue = convertBinaryToDecimal(octate);
    ipAddress = ipAddress + decimalValue + ".";
  });

  return ipAddress;
};

export const calculateSubnetMaskFromCidr = (
  cidr: number,
): string | undefined => {
  if (!Number.isInteger(cidr) || cidr < 0 || cidr > 32) return undefined;
  const hostBits = 32 - cidr;
  const subnetmask = "1".repeat(cidr) + "0".repeat(hostBits);
  const result = subnetmask.replace(/(.{8})/g, "$1.");
  return result.slice(0, result.length - 1);
};
