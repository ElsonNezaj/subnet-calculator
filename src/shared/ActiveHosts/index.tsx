import styles from "./styles.module.scss";

type IProps = {
  cidr: number;
  networkId: string;
  broadcastId: string;
};

export default function ActiveHosts({ broadcastId, cidr, networkId }: IProps) {
  const hostBits = 32 - cidr;
  const activeHosts = 2 ** hostBits - 2;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.reservedSection}>
          <p className={styles.ipLabel}>Network ID, e rezervuar</p>
          <p className={styles.subLabel}>{networkId}</p>
        </div>
        <div className={styles.reservedSection}>
          <p className={styles.ipLabel}>Broadcast ID, e rezervuar</p>
          <p className={styles.subLabel}>{broadcastId}</p>
        </div>
      </div>
      <div className={styles.chartContainer}>
        <div className={styles.reserved} />
        <div className={styles.activeHostsContainer}>
          <p className={styles.activeHostsLabel}>
            {activeHosts.toLocaleString("en-US")} hoste te perdorshem
          </p>
        </div>
        <div className={styles.reserved} />
      </div>
    </div>
  );
}
