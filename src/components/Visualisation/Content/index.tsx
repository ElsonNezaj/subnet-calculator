import { useMemo, useState } from "react";
import CustomInput from "../../../shared/CustomInput";
import useVisualisationStore, {
  type EditData,
  type Subnet,
  type VisualizationTableData,
} from "../../../store/useVisualisationStore";
import styles from "./styles.module.scss";
import {
  findHostBits,
  findNetworkIdBroadCastId,
  findSubnettingData,
  isCidrValid,
  isIpAddressValid,
  isNeededHostsValid,
} from "../../../utils";
import TotalVisualizer from "../../../shared/TotalVisualizer";
import DataTable from "../DataTable";

export default function Visualisation() {
  const networkId = useVisualisationStore((s) => s.networkId);
  const cidr = useVisualisationStore((s) => s.cidr);
  const subnets = useVisualisationStore((s) => s.subnets);

  const handleNetworkId = useVisualisationStore((s) => s.handleNetworkId);
  const handleCidr = useVisualisationStore((s) => s.handleCidr);
  const handleSubnetCreate = useVisualisationStore((s) => s.handleSubnetCreate);
  const handleSubnetDelete = useVisualisationStore((s) => s.handleSubnetDelete);
  const handleSubnetEdit = useVisualisationStore((s) => s.handleSubnetEdit);

  const [localCidr, setLocalCidr] = useState<string>(cidr?.toString() ?? "");

  const realNetworkId =
    isIpAddressValid(networkId) && !!cidr
      ? findNetworkIdBroadCastId(networkId, cidr, "network")
      : networkId;

  const isValidNetworkId = realNetworkId === networkId;

  const handleNetworkIdChange = (value: string) => [handleNetworkId(value)];

  const handleSubnetActions = (type: string, data?: number | EditData) => {
    switch (type) {
      case "create":
        handleSubnetCreate();
        break;
      case "delete":
        if (typeof data === "number") {
          handleSubnetDelete(data);
        }
        break;
      case "edit":
        if (typeof data === "object") {
          handleSubnetEdit(data.id, data.key, data.value);
        }
        break;
      default:
        break;
    }
  };

  // An invalid or empty mask clears the stored one, so no stale result is shown
  const handleCidrChange = (value: string) => {
    setLocalCidr(value);
    handleCidr(isCidrValid(Number(value)) ? Number(value) : null);
  };

  const hasInvalidHosts = subnets.some(
    (item) => item.neededHosts !== null && !isNeededHostsValid(item.neededHosts),
  );

  const { tableData, localError } = useMemo(() => {
    const composedSubetData: VisualizationTableData[] = [];
    if (!cidr || !isIpAddressValid(realNetworkId)) {
      return { tableData: composedSubetData, localError: null };
    }

    const totalAddresses = 2 ** (32 - cidr);
    let freeAddresses = totalAddresses;
    let startIP = realNetworkId;
    let firstUnallocated: { subnet: Subnet; hostBits: number } | null = null;

    const sortedSubnets = subnets
      .filter((item) => isNeededHostsValid(item.neededHosts))
      .sort((a, b) => Number(b.neededHosts) - Number(a.neededHosts));

    for (const item of sortedSubnets) {
      const h = findHostBits(Number(item.neededHosts));
      const blockSize = 2 ** h;
      // Same as the row's broadcast ID passing the network's broadcast ID
      if (blockSize > freeAddresses) {
        firstUnallocated ??= { subnet: item, hostBits: h };
        continue;
      }
      const rowData = findSubnettingData(startIP, h);
      startIP = rowData.nextStartIp;
      freeAddresses -= blockSize;
      composedSubetData.push({
        ...rowData,
        rowPrefix: 32 - h,
        freeHosts: blockSize - Number(item.neededHosts) - 2,
        neededHosts: item.neededHosts,
        id: item.id,
        color: item.color,
        name: item.name,
      });
    }

    let localError: { errorType: string; errorMessage: string } | null = null;
    if (firstUnallocated) {
      const { subnet, hostBits } = firstUnallocated;
      const label = subnet.name ? `Subneti "${subnet.name}": ` : "";
      const blockSize = 2 ** hostBits;
      localError =
        blockSize > totalAddresses
          ? {
              errorType: "Subneti eshte me i madh se rrjeti",
              errorMessage: `${label}${subnet.neededHosts} hoste kerkojne nje bllok me ${blockSize} adresa, por rrjeti /${cidr} ka vetem ${totalAddresses}`,
            }
          : {
              errorType: "Nuk ka adresa te mjaftueshme",
              errorMessage: `${label}${subnet.neededHosts} hoste kerkojne nje bllok /${32 - hostBits} (${blockSize} adresa), por kane mbetur vetem ${freeAddresses}`,
            };
    }
    return { tableData: composedSubetData, localError };
  }, [subnets, cidr, realNetworkId]);

  return (
    <div className={styles.container}>
      <p className={styles.title}>Vizualizimi i subneteve</p>
      <p className={styles.subTitle}>
        Shto subnetet qe te duhen dhe numrin e hosteve per secilin. Rjeti baze
        ndahet me VLSM, duke nisur nga subneti me i madh
      </p>
      <div className={styles.subnettingContainer}>
        <div className={styles.inputsContainer}>
          <div className={styles.mainInputs}>
            <CustomInput
              type="text"
              value={networkId}
              onChange={(e) => handleNetworkIdChange(e.target.value)}
              label="Network ID"
              placeholder="Shkruani nje Network ID"
              containerClassname={styles.mainInput}
            />
            <CustomInput
              type="number"
              min={1}
              max={32}
              value={localCidr}
              onChange={(e) => handleCidrChange(e.target.value)}
              label="Maska"
              placeholder="/CIDR"
              containerClassname={styles.mainInputNumber}
            />
          </div>
          {!isValidNetworkId && (
            <p className={styles.networkIdHelper}>
              Adresa e shenuar eshte adrese hosti, ka Network ID {realNetworkId}
              /{cidr}
            </p>
          )}
          {localCidr !== "" && cidr === null && (
            <p className={styles.networkIdHelper}>
              Maska duhet te jete numer i plote nga 1 deri ne 32
            </p>
          )}
          {hasInvalidHosts && (
            <p className={styles.networkIdHelper}>
              Numri i hosteve duhet te jete numer i plote me i madh se 0
            </p>
          )}
          {localError && (
            <p className={styles.networkIdHelper}>
              {localError.errorType}: {localError.errorMessage}
            </p>
          )}
          <div className={styles.helperContainer}>
            <p className={styles.helperLead}>Subnetet qe duhen</p>
            <p className={styles.helperText}>
              Renditen automatikisht nga me i madhe te me i vogli
            </p>
          </div>
          <div className={styles.subnetsContainer}>
            {subnets.length > 0 && (
              <div className={styles.headers}>
                <div className={styles.emptyspace} />
                <p className={styles.mainHeader}>Emri</p>
                <p className={styles.subHeader}>Hoste</p>
              </div>
            )}
            {[...subnets]
              .sort(
                (a: Subnet, b: Subnet) =>
                  Number(b.neededHosts) - Number(a.neededHosts),
              )
              .map((subnet) => (
                <div key={subnet.id} className={styles.subnetRow}>
                  <input
                    type="color"
                    className={styles.colorIndicator}
                    value={subnet.color || "#808080"}
                    onChange={(e) =>
                      handleSubnetActions("edit", {
                        id: subnet.id,
                        key: "color",
                        value: e.target.value,
                      })
                    }
                  />
                  <CustomInput
                    label=""
                    value={subnet.name}
                    type="text"
                    placeholder="Vendosni nje emer per subnetin"
                    onChange={(e) =>
                      handleSubnetActions("edit", {
                        id: subnet.id,
                        key: "name",
                        value: e.target.value,
                      })
                    }
                    containerClassname={styles.input}
                  />
                  <CustomInput
                    label=""
                    value={subnet.neededHosts ?? ""}
                    type="number"
                    placeholder="Numri i hosteve"
                    onChange={(e) =>
                      handleSubnetActions("edit", {
                        id: subnet.id,
                        key: "neededHosts",
                        value:
                          e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    containerClassname={styles.hostInput}
                  />
                  <div
                    onClick={() => handleSubnetActions("delete", subnet.id)}
                    className={styles.deleteContainer}
                  >
                    <p className={styles.deleteText}>X</p>
                  </div>
                </div>
              ))}
          </div>
          <div
            onClick={() => handleSubnetActions("create")}
            className={styles.addSubnetContainer}
          >
            <p className={styles.addSubnetLabel}>
              +&nbsp;&nbsp;&nbsp;Shto subnet
            </p>
          </div>
        </div>
        {cidr && !localError && (
          <TotalVisualizer
            cidr={cidr}
            networkId={realNetworkId}
            subnets={subnets}
            allocatedSubnets={tableData}
          />
        )}
      </div>
      {tableData.length > 0 && !localError && (
        <div className={styles.tableContainer}>
          <DataTable data={tableData} />
        </div>
      )}
    </div>
  );
}
