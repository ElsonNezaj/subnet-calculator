import { useEffect, useState } from "react";
import CustomInput from "../../shared/CustomInput";
import useVisualisationStore, {
  type EditData,
  type Subnet,
} from "../../store/useVisualisationStore";
import styles from "./styles.module.scss";
import { isCidrValid } from "../../utils";
import TotalVisualizer from "../../shared/TotalVisualizer";

export default function Visualisation() {
  const networkId = useVisualisationStore((s) => s.networkId);
  const cidr = useVisualisationStore((s) => s.cidr);
  const subnets = useVisualisationStore((s) => s.subnets);

  const handleNetworkId = useVisualisationStore((s) => s.handleNetworkId);
  const handleCidr = useVisualisationStore((s) => s.handleCidr);
  const handleSubnetCreate = useVisualisationStore((s) => s.handleSubnetCreate);
  const handleSubnetDelete = useVisualisationStore((s) => s.handleSubnetDelete);
  const handleSubnetEdit = useVisualisationStore((s) => s.handleSubnetEdit);

  const [localCidr, setLocalCidr] = useState<string>("");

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

  useEffect(() => {
    if (isCidrValid(Number(localCidr))) {
      handleCidr(Number(localCidr));
    }
  }, [localCidr, handleCidr]);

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
              onChange={(e) => setLocalCidr(e.target.value)}
              label="Maska"
              placeholder="/CIDR"
              containerClassname={styles.mainInputNumber}
            />
          </div>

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
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "");
                      handleSubnetActions("edit", {
                        id: subnet.id,
                        key: "neededHosts",
                        value: digits.length > 0 ? Number(digits) : null,
                      });
                    }}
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
        {cidr && (
          <TotalVisualizer
            cidr={cidr}
            networkId={networkId}
            subnets={subnets}
          />
        )}
      </div>
    </div>
  );
}
