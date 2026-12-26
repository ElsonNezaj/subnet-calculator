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
    <td className={`${styles.tableCell} ${styles.ip}`}>
      <span className={styles.ipPrefix}>{prefix}</span>
      <span className={undefined}>{lastOctet}</span>
    </td>
  );
}

export default function DataTable({ data }: IProps) {
  return (
    <table className={styles.tableContainer}>
      <thead>
        <tr>
          <th className={styles.th}>Subneti</th>
          <th align="right" className={styles.th}>
            Kerkuar
          </th>
          <th className={styles.th}>Prefiksi dhe maska</th>
          <th className={styles.th}>Subnet ID</th>
          <th className={styles.th}>IP e pare</th>
          <th className={styles.th}>IP e fundit</th>
          <th className={styles.th}>Broadcast ID</th>
          <th align="right" className={styles.th}>
            Hoste te lira
          </th>
        </tr>
      </thead>
      <tbody>
        {data
          .filter((item) => Number(item.neededHosts) > 0)
          .map((net, index) => {
            return (
              <tr key={index} className={`${styles.tableRow}`}>
                <td className={`${styles.tableCell}`}>
                  <div className={styles.identifiers}>
                    <div
                      style={{ backgroundColor: net.color }}
                      className={styles.colorContainer}
                    />
                    <p className={styles.label}>{net.name}</p>
                  </div>
                </td>
                <td className={styles.tableCell}>{net.neededHosts}</td>
                <td className={styles.tableCell}>
                  <div className={styles.maskContainer}>
                    <p className={styles.prefixLabel}>/{net.rowPrefix}</p>
                    <p className={styles.subnetmaskLabel}>
                      {formAddressFromOctates(
                        calculateSubnetMaskFromCidr(net.rowPrefix)?.split(
                          ".",
                        ) ?? [],
                      )}
                    </p>
                  </div>
                </td>
                <IpCell ip={net.startIp} />
                <IpCell ip={net.firstRangeIp} />
                <IpCell ip={net.lastRangeIp} />
                <IpCell ip={net.broadcastIp} />
                <td className={styles.tableCell}>{net.freeHosts}</td>
              </tr>
            );
          })}
      </tbody>
    </table>
  );
}
