import BinaryView from "../../shared/BinaryView";
import CustomInput from "../../shared/CustomInput";
import useSubnettingStore from "../../store/useSubnettingStore";
import {
  findBorrowedBitsAndSubnetNumber,
  findNetworkIdBroadCastId,
  isIpAddressValid,
  isSubnetmaskValid,
} from "../../utils";
import styles from "./styles.module.scss";

export default function Subnetting() {
  const networkId = useSubnettingStore((s) => s.networkId);
  const cidr = useSubnettingStore((s) => s.cidr);
  const subnetMask = useSubnettingStore((s) => s.subnetMask);
  const requestedSubnetSize = useSubnettingStore((s) => s.requestedSubnetSize);

  const handleNetwrokId = useSubnettingStore((s) => s.handleNetworkdId);
  const handleCidr = useSubnettingStore((s) => s.handleCidr);
  const handleRequestedSubnetSize = useSubnettingStore(
    (s) => s.handleRequestedSubnetSize,
  );

  const borrowed =
    requestedSubnetSize &&
    cidr &&
    findBorrowedBitsAndSubnetNumber(requestedSubnetSize, cidr).borrowed;

  const handleNetworkIdChange = (value: string) => {
    handleNetwrokId(value);
  };

  const handleCidrChange = (value: string) => {
    if (value === "") {
      handleCidr(null);
    } else {
      handleCidr(Number(value));
    }
  };

  const handleSubnetSizeChange = (value: string) => {
    if (value === "") {
      handleRequestedSubnetSize(null);
    } else {
      handleRequestedSubnetSize(Number(value));
    }
  };

  // BACKSTAGE NETWORK ID CONVERSION //
  const isInputValid =
    isIpAddressValid(networkId) && isSubnetmaskValid(subnetMask) && !!cidr;

  const realNetworkId = isInputValid
    ? findNetworkIdBroadCastId(networkId, cidr, "network")
    : networkId;

  const isHostAddress = isInputValid && realNetworkId !== networkId;
  // BACKSTAGE NETWORK ID CONVERSION //

  return (
    <div className={styles.container}>
      <p className={styles.title}>Ndarja ne subnete</p>
      <p className={styles.subtitle}>
        Subnetet krijohen duke huazuar bit nga pjesa e host. Bitet e huazuara
        behen pjese e rrjetit
      </p>
      <div className={styles.inputsContainer}>
        <CustomInput
          label="Network ID"
          containerClassname={styles.input}
          placeholder="Shkruani nje Network ID"
          value={networkId}
          onChange={(e) => handleNetworkIdChange(e.target.value)}
          type="text"
        />
        <CustomInput
          label="Prefix (CIDR)"
          containerClassname={styles.numberInput}
          placeholder="/CIDR"
          value={cidr ?? ""}
          onChange={(e) => handleCidrChange(e.target.value)}
          type="number"
          max={32}
          min={1}
        />
        <CustomInput
          label="Numri i subneteve"
          containerClassname={styles.numberInput}
          value={requestedSubnetSize ?? ""}
          onChange={(e) => handleSubnetSizeChange(e.target.value)}
          type="number"
        />
      </div>
      {isHostAddress && (
        <p className={styles.subTitle}>
          {networkId} nuk eshte Network ID, por nje adrese hosti. Network ID i
          rrjetit te saj eshte {realNetworkId}/{cidr}.
        </p>
      )}
      <>
        {isInputValid && requestedSubnetSize ? (
          <>
            <BinaryView
              cidr={cidr}
              ipAddress={realNetworkId}
              subnetMask={subnetMask}
              borrowedBitsSize={borrowed}
            />
          </>
        ) : (
          <div className={styles.inputErrors}>
            <p className={styles.errorLabel}>
              Ndarja ne subnete per input e dhene nuk mund te behet. Sigurohuni
              qe input jane te sakte!
            </p>
          </div>
        )}
      </>
    </div>
  );
}
