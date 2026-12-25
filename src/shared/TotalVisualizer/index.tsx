import styles from "./styles.module.scss";
import { type Subnet } from "../../store/useVisualisationStore";
import { useMemo } from "react";

type IProps = {
  subnets: Subnet[];
  networkId: string;
  cidr: number;
};

export default function TotalVisualizer({ cidr, networkId, subnets }: IProps) {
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
                {maxHostAvailable - totalHostsNeeded} adresa te lira.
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
    </div>
  );
}
