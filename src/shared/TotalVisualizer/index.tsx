import styles from "./styles.module.scss";
import {
  type Subnet,
  type VisualizationTableData,
} from "../../store/useVisualisationStore";
import { useMemo } from "react";
import {
  findHostBits,
  isIpAddressValid,
  isNeededHostsValid,
} from "../../utils";

type IProps = {
  subnets: Subnet[];
  allocatedSubnets: VisualizationTableData[];
  networkId: string;
  cidr: number;
};

export default function TotalVisualizer({
  cidr,
  networkId,
  subnets,
  allocatedSubnets,
}: IProps) {
  // Each subnet takes a whole power-of-2 block, not just the hosts it needs
  const requiredAddresses = useMemo(() => {
    let totalNumber = 0;

    subnets.forEach((subnet) => {
      if (isNeededHostsValid(subnet.neededHosts)) {
        totalNumber = totalNumber + 2 ** findHostBits(subnet.neededHosts);
      }
    });

    return totalNumber;
  }, [subnets]);

  const maxHostAvailable = useMemo(() => {
    return 2 ** (32 - cidr);
  }, [cidr]);

  const percentageFilled = Number(
    ((requiredAddresses / maxHostAvailable) * 100).toFixed(2),
  );

  const allocatedAddresses = allocatedSubnets.reduce(
    (total, subnet) => total + 2 ** (32 - subnet.rowPrefix),
    0,
  );
  const availableAddresses = maxHostAvailable - allocatedAddresses;

  return (
    <div className={styles.container}>
      {!isIpAddressValid(networkId) ? (
        <div className={styles.messageContainer}>
          <p className={styles.missingMessage}>
            Vendosni nje Network ID te vlefshem
          </p>
        </div>
      ) : requiredAddresses > 0 ? (
        <>
          {requiredAddresses <= maxHostAvailable ? (
            <div className={styles.successMessageContainer}>
              <p className={styles.header}>Ndarja eshte e mundur</p>
              <p className={styles.text}>
                Perdoren {requiredAddresses} nga {maxHostAvailable} adresat e{" "}
                {networkId}/{cidr} ({percentageFilled}%). Mbeten{" "}
                {availableAddresses} adresa te lira.
              </p>
            </div>
          ) : (
            <div className={styles.errorMessageContainer}>
              <p className={styles.header}>Ndarja nuk eshte e mundur</p>
              <p className={styles.text}>
                Kerkesat duan {requiredAddresses} adresa, ndersa {networkId}/
                {cidr} ka vetem {maxHostAvailable}. Mungojne{" "}
                {requiredAddresses - maxHostAvailable} adresa.
              </p>
            </div>
          )}
        </>
      ) : (
        <div className={styles.messageContainer}>
          <p className={styles.missingMessage}>
            {subnets.length > 0
              ? "Vendosni numrin e hosteve per te pakten 1 subnet"
              : "Vendosni te pakten 1 subnet"}
          </p>
        </div>
      )}

      <div className={styles.visualizerInfo}>
        <div className={styles.info}>
          <p className={styles.networkId}>
            {networkId}/{cidr}
          </p>
          <p className={styles.adresses}>{maxHostAvailable} adresa</p>
        </div>
        <div className={styles.visualizerContainer}>
          {allocatedSubnets.map((subnet) => {
            if (Number(subnet.neededHosts) > 0)
              return (
                <div
                  key={subnet.id}
                  title={`${subnet.name} /${subnet.rowPrefix}`.trim()}
                  style={{
                    backgroundColor: subnet.color,
                    width: ` ${(2 ** (32 - subnet.rowPrefix) / maxHostAvailable) * 100}%`,
                  }}
                  className={styles.section}
                >
                  <div className={styles.labelContainer}>
                    <p className={styles.label}>
                      {subnet.name}&nbsp;/{subnet.rowPrefix}
                    </p>
                  </div>
                </div>
              );
          })}
          {availableAddresses > 0 && (
            <div
              title={`E lire, ${availableAddresses} adresa`}
              style={{
                backgroundColor: "grey",
                width: ` ${(availableAddresses / maxHostAvailable) * 100}%`,
              }}
              className={styles.section}
            >
              <div className={styles.labelContainer}>
                <p className={styles.label}>
                  E lire, {availableAddresses} adresa
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
