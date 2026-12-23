import ActiveHosts from "../../shared/ActiveHosts";
import BinaryView from "../../shared/BinaryView";
import CustomInput from "../../shared/CustomInput";
import useUseableHostStore from "../../store/useUseableHostStore";
import {
  findNetworkIdBroadCastId,
  getUsableIpRangeFromBinary,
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

  const isInputValid =
    isIpAddressValid(networkId) && isSubnetmaskValid(subnetMask) && !!cidr;

  const realNetworkId = isInputValid
    ? findNetworkIdBroadCastId(networkId, cidr, "network")
    : networkId;
  const broadcastId = isInputValid
    ? findNetworkIdBroadCastId(networkId, cidr, "broadcast")
    : "";
  const isHostAddress = isInputValid && realNetworkId !== networkId;

  const { firstIp, lastIp } = isInputValid
    ? getUsableIpRangeFromBinary(realNetworkId, broadcastId)
    : { firstIp: "", lastIp: "" };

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
      <BinaryView
        cidr={cidr}
        ipAddress={realNetworkId}
        subnetMask={subnetMask}
        borrowedBitsSize={null}
      />
      {isHostAddress && (
        <p className={styles.subText}>
          {networkId} nuk eshte Network ID, por nje adrese hosti. Network ID i
          rrjetit te saj eshte {realNetworkId}/{cidr}.
        </p>
      )}
      {isInputValid && cidr && (
        <ActiveHosts
          broadcastId={broadcastId}
          cidr={cidr}
          networkId={realNetworkId}
        />
      )}
      {isInputValid && cidr && (
        <div className={styles.resultsContainer}>
          <div className={styles.result}>
            <p className={styles.resultTitle}>IP e pare</p>
            <p className={styles.resultValue}>{firstIp}</p>
            <p className={styles.footer}>Network ID plus 1</p>
          </div>
          <div className={styles.result}>
            <p className={styles.resultTitle}>IP e fundit</p>
            <p className={styles.resultValue}>{lastIp}</p>
            <p className={styles.footer}>Broadcast minus 1</p>
          </div>
          <div className={styles.result}>
            <p className={styles.resultTitle}>Numri i hosteve</p>
            <p className={styles.resultValue}>
              {(2 ** (32 - cidr) - 2).toLocaleString("en-US")}
            </p>
            <p className={styles.footer}>
              2<sup>{32 - cidr}</sup>-2:{32 - cidr} bit hosti, pa dy adresat e
              rezervuara
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
