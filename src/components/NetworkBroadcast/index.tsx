import { useDebounce } from "../../debounce";
import BinaryView from "../../shared/BinaryView";
import CustomInput from "../../shared/CustomInput";
import useNetworkStore, {
  type ErrorMessage,
} from "../../store/useNetworkStore";
import {
  findNetworkIdBroadCastId,
  isIpAddressValid,
  isSubnetmaskValid,
} from "../../utils";

import styles from "./styles.module.scss";

export default function NetworkBroadcast() {
  const ipAddress = useNetworkStore((s) => s.ipAddress);
  const cidr = useNetworkStore((s) => s.cidr);
  const subnetmask = useNetworkStore((s) => s.subnetmask);
  const handleSubnetChange = useNetworkStore((s) => s.handleSubnetMaskUpdate);
  const handleIpUpdate = useNetworkStore((s) => s.handleIpAddressUpdate);
  const handleCidrUpdate = useNetworkStore((s) => s.handleCidrUpdate);

  const errors: ErrorMessage[] = [];

  const handleIpAddressUpdate = (value: string) => {
    handleIpUpdate(value);
  };

  const handleSubnetMaskUpdateUpdate = (value: string) => {
    handleSubnetChange(value);
  };

  const handleCidrInputUpdate = (value: string) => {
    handleCidrUpdate(value === "" ? null : Number(value));
  };

  const ipAddressDebounce = useDebounce(ipAddress);
  const subnetMaskDebounce = useDebounce(subnetmask);

  if (subnetMaskDebounce && !isSubnetmaskValid(subnetMaskDebounce)) {
    errors.push({ cause: "invalid_subnet", errorMessage: "Invalid Subnet" });
  }

  if (ipAddressDebounce && !isIpAddressValid(ipAddressDebounce)) {
    errors.push({
      cause: "invalid_address",
      errorMessage: "Invalid IP Address",
    });
  }

  return (
    <div className={styles.container}>
      <p className={styles.header}>Network ID dhe Broadcast ID</p>
      <p className={styles.subText}>
        Shkruaj nje adrese IP dhe nje maske. Vija e zeze ne rrejt ndan bitet e
        rrjetit nga te hostit
      </p>
      <div className={styles.inputsContainer}>
        <CustomInput
          label="Adresa IP"
          placeholder="Shkruani nje adrese IP te vlefshme"
          type="text"
          value={ipAddress}
          onChange={(e) => handleIpAddressUpdate(e.target.value)}
          containerClassname={styles.inputContainer}
          className={styles.input}
        />
        <CustomInput
          label="Subnet mask"
          placeholder="Shkruani nje subnet mask te vlefshme"
          type="text"
          value={subnetmask}
          onChange={(e) => handleSubnetMaskUpdateUpdate(e.target.value)}
          containerClassname={styles.inputContainer}
          className={styles.input}
        />
        <CustomInput
          label="CIDR (Prefix)"
          placeholder="/CIDR"
          type="number"
          max={32}
          min={1}
          value={cidr ?? ""}
          onChange={(e) => handleCidrInputUpdate(e.target.value)}
          containerClassname={styles.prefixInputContainer}
          className={styles.input}
        />
      </div>
      <BinaryView
        cidr={cidr}
        ipAddress={ipAddress}
        subnetMask={subnetmask}
        borrowedBitsSize={null}
      />
      {isIpAddressValid(ipAddress) && isSubnetmaskValid(subnetmask) && cidr && (
        <div className={styles.resultsContainer}>
          <div className={styles.result}>
            <p className={styles.resultTitle}>Network ID</p>
            <p className={styles.resultValue}>
              {findNetworkIdBroadCastId(ipAddress, cidr, "network")}
            </p>
            <p className={styles.footer}>Bitet e hostit behen 0</p>
          </div>
          <div className={styles.result}>
            <p className={styles.resultTitle}>Broadcast ID</p>
            <p className={styles.resultValue}>
              {findNetworkIdBroadCastId(ipAddress, cidr, "broadcast")}
            </p>
            <p className={styles.footer}>Bitet e hostit behen 1</p>
          </div>
        </div>
      )}
    </div>
  );
}
