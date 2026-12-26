// CONSTANTS

export const SUBNETMASK_VALID_VALUES = [
  0, 128, 192, 224, 240, 248, 252, 254, 255,
];

export const SUBNETMASK_BY_CLASS: Record<string, string> = {
  a: "255.0.0.0",
  b: "255.255.0.0",
  c: "255.255.255.0",
};

const PRIVATE_IP_RANGES: { start: string; end: string; type: string }[] = [
  { start: "10.0.0.0", end: "10.255.255.255", type: "Private" },
  { start: "172.16.0.0", end: "172.31.255.255", type: "Private" },
  { start: "192.168.0.0", end: "192.168.255.255", type: "Private" },
  { start: "127.0.0.0", end: "127.255.255.255", type: "Loopback" },
  { start: "169.254.0.0", end: "169.254.255.255", type: "Link-Local" },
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
  return octates.map((octate) => convertBinaryToDecimal(octate)).join(".");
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

export const calculateCidrFromMask = (mask: string): number => {
  const octates = mask.split(".");
  let positiveBitsCount = 0;
  for (const octate of octates) {
    const binary = convertDecimalToBinary(Number(octate));
    for (const char of binary) {
      if (char === "1") positiveBitsCount++;
    }
  }
  return positiveBitsCount;
};

export const isSubnetmaskValid = (mask: string): boolean => {
  const parts = mask.split(".");
  if (parts.length !== 4) return false;
  if (!parts.every((p) => /^\d{1,3}$/.test(p))) return false;

  const octets = parts.map(Number);
  let seenPartial = false;
  for (const octet of octets) {
    if (!SUBNETMASK_VALID_VALUES.includes(octet)) return false;
    if (seenPartial && octet !== 0) return false;
    if (octet !== 255) seenPartial = true;
  }
  return true;
};

export const isIpAddressValid = (value: string) => {
  const parts = value.split(".");
  if (parts.length !== 4) return false;
  if (!parts.every((p) => /^\d{1,3}$/.test(p))) return false;

  const octets = parts.map(Number);
  if (octets[0] === 0) return false;
  for (const octet of octets) {
    if (octet > 255 || octet < 0) return false;
  }
  return true;
};

const convertIpHostForNetworkId = (
  hostBits: number,
  cidr: number,
  binaryAddress: string,
) => {
  const binary = binaryAddress.slice(0, cidr) + "0".repeat(hostBits);
  return binary;
};

const convertIpHostForBroadcastId = (
  hostBits: number,
  cidr: number,
  binaryAddress: string,
) => {
  const binary = binaryAddress.slice(0, cidr) + "1".repeat(hostBits);
  return binary;
};

export const findNetworkIdBroadCastId = (
  ipAddres: string,
  cidr: number,
  type: string,
) => {
  const ipParts = ipAddres.split(".");
  let binaryAddress = "";
  ipParts.forEach((item) => {
    const binaryItem = convertDecimalToBinary(Number(item));
    binaryAddress = binaryAddress + binaryItem;
  });
  const hostBits = 32 - cidr;
  const networkBinary =
    type === "network"
      ? convertIpHostForNetworkId(hostBits, cidr, binaryAddress)
      : convertIpHostForBroadcastId(hostBits, cidr, binaryAddress);

  const octates: string[] = [];
  let tempOctate = "";
  for (let i = 0; i < networkBinary.length; i++) {
    tempOctate = tempOctate + networkBinary[i];
    if ((i + 1) % 8 === 0) {
      octates.push(tempOctate);
      tempOctate = "";
    }
  }
  const networkId = formAddressFromOctates(octates);
  return networkId;
};

export const findWildcardMask = (subnetMask: string) => {
  let wildcard = "";
  const subnetParts = subnetMask.split(".");
  subnetParts.forEach((part) => {
    const number = Number(part);
    const remainder = 255 - number;
    wildcard = wildcard + remainder + ".";
  });
  return wildcard.slice(0, wildcard.length - 1);
};

export const findBroadCastIdFromNetworkId = (
  networkId: string,
  subnetMask: string,
) => {
  const binaryNetworkId = networkId
    .split(".")
    .map((part) => convertDecimalToBinary(Number(part)))
    .join("");
  const binaryWildcardMask = findWildcardMask(subnetMask)
    .split(".")
    .map((part) => convertDecimalToBinary(Number(part)))
    .join("");

  const octates: string[] = [];
  let tempOctate = "";

  if (binaryNetworkId.length === 32 && binaryWildcardMask.length === 32) {
    for (let index = 0; index < 32; index++) {
      const wildcardBit = binaryWildcardMask[index];
      const networkBit = binaryNetworkId[index];
      if (networkBit === "1" || wildcardBit === "1") {
        tempOctate = tempOctate + "1";
      } else {
        tempOctate = tempOctate + "0";
      }
      if ((index + 1) % 8 === 0) {
        octates.push(tempOctate);
        tempOctate = "";
      }
    }
  }

  const broadcastId = formAddressFromOctates(octates);
  return broadcastId;
};

type Range = "firstIp" | "lastIp";

export const getUsableIpRangeFromBinary = (
  networkId: string,
  broadcastId: string,
): Record<Range, string> => {
  const netBin = networkId
    .split(".")
    .map((part) => convertDecimalToBinary(Number(part)))
    .join("");
  const bcastBin = broadcastId
    .split(".")
    .map((part) => convertDecimalToBinary(Number(part)))
    .join("");

  const netInt = parseInt(netBin, 2);
  const bcastInt = parseInt(bcastBin, 2);

  if (bcastInt - netInt <= 1) {
    return {
      firstIp: networkId,
      lastIp: broadcastId,
    };
  }

  const firstBin = (netInt + 1).toString(2).padStart(32, "0");
  const firstBinOctates = firstBin.match(/.{1,8}/g) ?? [];
  const lastBin = (bcastInt - 1).toString(2).padStart(32, "0");
  const lastBinOctates = lastBin.match(/.{1,8}/g) ?? [];

  return {
    firstIp: formAddressFromOctates(firstBinOctates),
    lastIp: formAddressFromOctates(lastBinOctates),
  };
};

type SubnettingDetails = {
  borrowed: number;
  borrowedError: boolean;
  newPrefix: number;
  subnetSize: number;
  totalHosts: number;
  useableHosts: number;
};

export const isSubnetCountValid = (value: number | null): value is number =>
  value !== null && Number.isInteger(value) && value >= 1;

export const isCidrValid = (value: number): boolean =>
  Number.isInteger(value) && value >= 1 && value <= 32;

export const findBorrowedBitsAndSubnetNumber = (
  requestedSubnetNumber: number | null,
  cidr: number | null,
): SubnettingDetails => {
  let borrowedBits = 0;
  let borrowedError = false;
  let newPrefix = cidr ?? 0;
  let totalHosts = 0;
  let useableHosts = 0;
  if (cidr !== null && isSubnetCountValid(requestedSubnetNumber)) {
    const hostBits = 32 - cidr;
    while (2 ** borrowedBits < requestedSubnetNumber) {
      borrowedBits++;
    }

    if (borrowedBits > hostBits) {
      borrowedError = true;
    }

    newPrefix = cidr + borrowedBits;
    totalHosts = 2 ** (32 - newPrefix);
    useableHosts = totalHosts - 2;
  }
  return {
    borrowed: borrowedBits,
    borrowedError: borrowedError,
    subnetSize: 2 ** borrowedBits,
    newPrefix: newPrefix,
    totalHosts: totalHosts,
    useableHosts: useableHosts,
  };
};

export const isNeededHostsValid = (value: number | null): value is number =>
  value !== null && Number.isInteger(value) && value >= 1;

// Smallest number of host bits whose block fits the hosts plus the network and broadcast addresses
export const findHostBits = (neededHosts: number): number => {
  let hostBits = 2;
  while (2 ** hostBits - 2 < neededHosts) {
    hostBits++;
  }
  return hostBits;
};

export const findIpType = (ipAddress: string) => {
  const parsedIpAddress = parseInt(
    ipAddress
      .split(".")
      .map((part) => convertDecimalToBinary(Number(part)))
      .join(""),
    2,
  );

  let type: { start: string; end: string; type: string } = {
    start: "",
    end: "",
    type: "Publike",
  };

  for (const range of PRIVATE_IP_RANGES) {
    const parsedBeginId = parseInt(
      range.start
        .split(".")
        .map((part) => convertDecimalToBinary(Number(part)))
        .join(""),
      2,
    );

    const parsedEndId = parseInt(
      range.end
        .split(".")
        .map((part) => convertDecimalToBinary(Number(part)))
        .join(""),
      2,
    );
    if (parsedIpAddress >= parsedBeginId && parsedIpAddress <= parsedEndId) {
      type = range;
      break;
    }
  }

  return type;
};

export type SubnettingData = {
  startIp: string;
  firstRangeIp: string;
  lastRangeIp: string;
  broadcastIp: string;
  nextStartIp: string;
};

export const findSubnettingData = (
  startIp: string,
  hostBits: number,
): SubnettingData => {
  const startIpValue = parseInt(
    startIp
      .split(".")
      .map((part) => convertDecimalToBinary(Number(part)))
      .join(""),
    2,
  );

  const broadcastValue = startIpValue + (2 ** hostBits - 1);
  const broadcastIp = formAddressFromOctates(
    broadcastValue
      .toString(2)
      .padStart(32, "0")
      .match(/.{1,8}/g) ?? [],
  );

  const firstRangeIp = formAddressFromOctates(
    (startIpValue + 1)
      .toString(2)
      .padStart(32, "0")
      .match(/.{1,8}/g) ?? [],
  );

  const lastRangeIp = formAddressFromOctates(
    (broadcastValue - 1)
      .toString(2)
      .padStart(32, "0")
      .match(/.{1,8}/g) ?? [],
  );

  const nextStartIp = formAddressFromOctates(
    (broadcastValue + 1)
      .toString(2)
      .padStart(32, "0")
      .match(/.{1,8}/g) ?? [],
  );

  return {
    startIp: startIp,
    firstRangeIp: firstRangeIp,
    lastRangeIp: lastRangeIp,
    broadcastIp: broadcastIp,
    nextStartIp: nextStartIp,
  };
};
