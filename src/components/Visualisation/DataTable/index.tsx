import type { VisualizationTableData } from "../../../store/useVisualisationStore";
import {
  calculateSubnetMaskFromCidr,
  formAddressFromOctates,
} from "../../../utils";
import styles from "./styles.module.scss";

type IProps = {
  data: VisualizationTableData[];
};

function IpCell({ ip }: { ip: string }) {
  const lastDot = ip.lastIndexOf(".");
  const prefix = ip.slice(0, lastDot + 1);
  const lastOctet = ip.slice(lastDot + 1);

  return (
    <td className={`${styles.tableCell} ${styles.mono}`}>
      <span className={styles.muted}>{prefix}</span>
      <span className={styles.strong}>{lastOctet}</span>
    </td>
  );
}

export default function DataTable({ data }: IProps) {
  return (
    <table className={styles.tableContainer}>
      <thead>
        <tr>
          <th className={styles.th}>Subneti</th>
          <th className={`${styles.th} ${styles.alignRight}`}>Kërkuar</th>
          <th className={styles.th}>Prefiksi dhe maska</th>
          <th className={styles.th}>Subnet ID</th>
          <th className={styles.th}>IP e parë</th>
          <th className={styles.th}>IP e fundit</th>
          <th className={styles.th}>Broadcast ID</th>
          <th className={`${styles.th} ${styles.alignRight} ${styles.narrow}`}>
            Hoste të lira
          </th>
        </tr>
      </thead>
      <tbody>
        {data.map((net) => (
          <tr key={net.id} className={styles.tableRow}>
            <td className={styles.tableCell}>
              <div className={styles.identifiers}>
                <span
                  style={{ backgroundColor: net.color || "#808080" }}
                  className={styles.colorMarker}
                />
                <span className={styles.label}>{net.name}</span>
              </div>
            </td>
            <td
              className={`${styles.tableCell} ${styles.mono} ${styles.alignRight}`}
            >
              {net.neededHosts}
            </td>
            <td className={`${styles.tableCell} ${styles.mono}`}>
              <span className={styles.strong}>/{net.rowPrefix}</span>{" "}
              <span className={styles.muted}>
                {formAddressFromOctates(
                  calculateSubnetMaskFromCidr(net.rowPrefix)?.split(".") ?? [],
                )}
              </span>
            </td>
            <IpCell ip={net.startIp} />
            <IpCell ip={net.firstRangeIp} />
            <IpCell ip={net.lastRangeIp} />
            <IpCell ip={net.broadcastIp} />
            <td
              className={`${styles.tableCell} ${styles.mono} ${styles.alignRight}`}
            >
              {net.freeHosts}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
