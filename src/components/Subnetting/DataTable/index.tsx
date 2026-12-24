import type { SubnettingData } from "../../../utils";
import styles from "./styles.module.scss";

type IProps = {
  subnets: SubnettingData[];
  hosts: number;
  requestedSubnetSize: number;
};

function IpCell({ ip, highlight }: { ip: string; highlight: boolean }) {
  const lastDot = ip.lastIndexOf(".");
  const prefix = ip.slice(0, lastDot + 1);
  const lastOctet = ip.slice(lastDot + 1);

  return (
    <td className={`${styles.tableCell} ${styles.ip}`}>
      <span className={styles.ipPrefix}>{prefix}</span>
      <span className={highlight ? styles.ipOctet : undefined}>
        {lastOctet}
      </span>
    </td>
  );
}

export default function DataTable({
  subnets,
  hosts,
  requestedSubnetSize,
}: IProps) {
  return (
    <table className={styles.tableContainer}>
      <thead>
        <tr>
          <th className={styles.th}>Subneti</th>
          <th className={styles.th}>Subnet ID</th>
          <th className={styles.th}>Broadcast ID</th>
          <th className={styles.th}>IP e parë</th>
          <th className={styles.th}>IP e fundit</th>
          <th className={`${styles.th} ${styles.alignRight}`}>Hoste</th>
        </tr>
      </thead>
      <tbody>
        {subnets.map((net, index) => {
          const isExtra = index + 1 > requestedSubnetSize;

          return (
            <tr
              key={index}
              className={`${styles.tableRow} ${isExtra ? styles.extraRow : ""}`}
            >
              <td className={`${styles.tableCell} ${styles.index}`}>
                {index + 1}
                {isExtra && <span className={styles.badge}>rezervë</span>}
              </td>
              <IpCell ip={net.startIp} highlight={!isExtra} />
              <IpCell ip={net.broadcastIp} highlight={!isExtra} />
              <IpCell ip={net.firstRangeIp} highlight={!isExtra} />
              <IpCell ip={net.lastRangeIp} highlight={!isExtra} />
              <td
                className={`${styles.tableCell} ${styles.ip} ${styles.alignRight}`}
              >
                {2 ** hosts - 2}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
