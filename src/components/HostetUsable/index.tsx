import ActiveHosts from "../../shared/ActiveHosts";
import BinaryView from "../../shared/BinaryView";
import CustomInput from "../../shared/CustomInput";
import useUseableHostStore from "../../store/useUseableHostStore";
import {
  findBroadCastIdFromNetworkId,
  isIpAddressValid,
  isSubnetmaskValid,
} from "../../utils";
import styles from "./styles.module.scss";

export default function HostetUsable() {
  const networkId = useUseableHostStore((s) => s.networkId);
  const cidr = useUseableHostStore((s) => s.cidr);
  const subnetMask = useUseableHostStore((s) => s.subnetMask);
  const handleNetworkId = useUseableHostStore((s) => s.handleNetworkId);
  const handleCidr = useUseableHostStore((s) => s.handleCidr);

  const handleNetworkIdUpdate = (value: string) => {
    handleNetworkId(value);
  };

  const handleCidrUpdate = (value: string) => {
    handleCidr(value === "" ? null : Number(value));
  };

  console.log(findBroadCastIdFromNetworkId(networkId, subnetMask));

  return (
    <div className={styles.container}>
      <p className={styles.header}>Hostet e perdorshem ne nje rrjet</p>
      <p className={styles.subText}>
        Shkruaj Network ID. Nese e le masken bosh, merret maska e klases se
        adreses.
      </p>
      <div className={styles.inputsContainer}>
        <CustomInput
          containerClassname={styles.inputContainer}
          label="Network ID"
          placeholder="Shkruani nje Network ID"
          type="text"
          value={networkId}
          onChange={(e) => handleNetworkIdUpdate(e.target.value)}
        />
        <CustomInput
          containerClassname={styles.inputContainer}
          label="Prefix (CIDR) , opsionale"
          placeholder="/CIDR"
          type="number"
          max={32}
          min={1}
          value={cidr ?? ""}
          onChange={(e) => handleCidrUpdate(e.target.value)}
        />
      </div>
      <BinaryView cidr={cidr} ipAddress={networkId} subnetMask={subnetMask} />
      {isIpAddressValid(networkId) && isSubnetmaskValid(subnetMask) && cidr && (
        <ActiveHosts
          broadcastId={findBroadCastIdFromNetworkId(networkId, subnetMask)}
          cidr={cidr}
          networkId={networkId}
        />
      )}
    </div>
  );
}
