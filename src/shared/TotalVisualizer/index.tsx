import styles from "./styles.module.scss";
import { type Subnet } from "../../store/useVisualisationStore";
import { useMemo } from "react";

type IProps = {
  subnets: Subnet[];
  allocatedSubnets: {
    id: number;
    startIp: string;
    firstRangeIp: string;
    lastRangeIp: string;
    broadcastIp: string;
    nextStartIp: string;
    rowPrefix: number;
    freeHosts: number;
    neededHosts: number | null;
    color: string;
    name: string;
  }[];
  networkId: string;
  cidr: number;
};

export default function TotalVisualizer({
  cidr,
  networkId,
  subnets,
  allocatedSubnets,
}: IProps) {
  const totalHostsNeeded = useMemo(() => {
    let totalNumber = 0;

    subnets.forEach((subnet) => {
      totalNumber = totalNumber + (subnet.neededHosts ?? 0);
    });

    return totalNumber;
  }, [subnets]);

  const maxHostAvailable = useMemo(() => {
    return 2 ** (32 - cidr);
  }, [cidr]);

  const percentageFilled = Number(
    ((totalHostsNeeded / maxHostAvailable) * 100).toFixed(2),
  );

  const availableHosts = maxHostAvailable - totalHostsNeeded;

  return (
    <div className={styles.container}>
      {subnets.length > 0 ? (
        <>
          {percentageFilled <= 100 ? (
            <div className={styles.successMessageContainer}>
              <p className={styles.header}>Ndarja eshte e mundur</p>
              <p className={styles.text}>
                Perdoren {totalHostsNeeded} nga {maxHostAvailable} adresat e{" "}
                {networkId}/{cidr} ({percentageFilled}%). Mbeten{" "}
                {availableHosts} adresa te lira.
              </p>
            </div>
          ) : (
            <div className={styles.errorMessageContainer}>
              <p className={styles.header}>Ndarja nuk eshte e mundur</p>
              <p className={styles.text}>
                Kerkesat duan {totalHostsNeeded} adresa, ndersa {networkId}/
                {cidr} ka vetem {maxHostAvailable}. Mungojne{" "}
                {totalHostsNeeded - maxHostAvailable} adresa.
              </p>
            </div>
          )}
        </>
      ) : (
        <div className={styles.messageContainer}>
          <p className={styles.missingMessage}>Vendosni te pakten 1 subnet</p>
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
          {allocatedSubnets.map((subnet) => (
            <div
              key={subnet.id}
              style={{
                backgroundColor: subnet.color,
                width: ` ${(Number(subnet.neededHosts) / maxHostAvailable) * 100}%`,
              }}
              className={styles.section}
            >
              <div className={styles.labelContainer}>
                <p className={styles.label}>
                  {subnet.name}&nbsp;/{subnet.rowPrefix}
                </p>
              </div>
            </div>
          ))}
          <div
            style={{
              backgroundColor: "grey",
              width: ` ${(availableHosts / maxHostAvailable) * 100}%`,
            }}
            className={styles.section}
          >
            <div className={styles.labelContainer}>
              <p className={styles.label}>E lire, {availableHosts} adresa</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
