import CustomInput from "../../shared/CustomInput";
import useSubnettingStore from "../../store/useSubnettingStore";
import styles from "./styles.module.scss";

export default function Subnetting() {
  const networkId = useSubnettingStore((s) => s.networkId);
  const cidr = useSubnettingStore((s) => s.cidr);
  const requestedSubnetSize = useSubnettingStore((s) => s.requestedSubnetSize);

  const handleNetwrokId = useSubnettingStore((s) => s.handleNetworkdId);
  const handleCidr = useSubnettingStore((s) => s.handleCidr);
  const handleRequestedSubnetSize = useSubnettingStore(
    (s) => s.handleRequestedSubnetSize,
  );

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
          containerClassname={styles.input}
          placeholder="/CIDR"
          value={cidr ?? ""}
          onChange={(e) => handleCidrChange(e.target.value)}
          type="number"
          max={32}
          min={1}
        />
        <CustomInput
          label="Numri i subneteve"
          containerClassname={styles.input}
          placeholder="/CIDR"
          value={requestedSubnetSize ?? ""}
          onChange={(e) => handleSubnetSizeChange(e.target.value)}
          type="number"
        />
      </div>
    </div>
  );
}
