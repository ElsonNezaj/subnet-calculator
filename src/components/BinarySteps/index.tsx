import BinaryView from "../../shared/BinaryView";
import CustomInput from "../../shared/CustomInput";
import useBinaryStepsStore from "../../store/useBinarySteps";
import {
  findIpType,
  findNetworkIdBroadCastId,
  findWildcardMask,
  isIpAddressValid,
  isSubnetmaskValid,
} from "../../utils";
import styles from "./styles.module.scss";

export default function HapatBinar() {
  const ipAddress = useBinaryStepsStore((s) => s.ipAddress);
  const cidr = useBinaryStepsStore((s) => s.cidr);
  const subnetMask = useBinaryStepsStore((s) => s.subnetMask);
  const handleIpAddress = useBinaryStepsStore((s) => s.handleIpAddress);
  const handleCidr = useBinaryStepsStore((s) => s.handleCidr);

  const handleIpAddressChange = (value: string) => {
    handleIpAddress(value);
  };

  const handleCidrChange = (value: string) => {
    if (value === "") {
      handleCidr(null);
    } else {
      handleCidr(Number(value));
    }
  };

  const areInputsValid =
    isIpAddressValid(ipAddress) && isSubnetmaskValid(subnetMask) && !!cidr;

  const networkId =
    cidr && findNetworkIdBroadCastId(ipAddress, cidr, "network");
  const broadcastId =
    cidr && findNetworkIdBroadCastId(ipAddress, cidr, "broadcast");

  const wildCardMask = findWildcardMask(subnetMask);

  const findIpClass = (): { value: string; label: string } => {
    let returnData = { value: "", label: "" };
    const firstOctate = Number(ipAddress.split(".")[0]);
    if (firstOctate >= 1 && firstOctate <= 126) {
      returnData = {
        value: "A",
        label: `Okteti i pare ${firstOctate}, brenda intervalit 1 - 126`,
      };
    } else if (firstOctate >= 128 && firstOctate <= 191) {
      returnData = {
        value: "B",
        label: `Okteti i pare ${firstOctate}, brenda intervalit 128 - 191`,
      };
    } else if (firstOctate >= 192 && firstOctate <= 223) {
      returnData = {
        value: "C",
        label: `Okteti i pare ${firstOctate}, brenda intervalit 192 - 223`,
      };
    } else if (firstOctate >= 224 && firstOctate <= 239) {
      returnData = {
        value: "D",
        label: `Okteti i pare ${firstOctate}, brenda intervalit 224 - 239`,
      };
    } else if (firstOctate >= 240 && firstOctate <= 255) {
      returnData = {
        value: "E",
        label: `Okteti i pare ${firstOctate}, brenda intervalit 240 - 255`,
      };
    }
    return returnData;
  };

  return (
    <div className={styles.container}>
      <p className={styles.title}>Hapat ne binare</p>
      <p className={styles.subTitle}>
        Kjo eshte llogaritja qe ben kompjuteri. Tri operacione mbi 32 bit japun
        Network ID dhe Broadcast ID.
      </p>
      <div className={styles.inputsContainer}>
        <CustomInput
          label="Adresa IP"
          containerClassname={styles.input}
          value={ipAddress}
          onChange={(e) => handleIpAddressChange(e.target.value)}
          placeholder="Vendosni nje Adrese IP"
          type="text"
        />
        <CustomInput
          onChange={(e) => handleCidrChange(e.target.value)}
          value={cidr ?? ""}
          type="number"
          max={32}
          min={1}
          label="Prefix (CIDR)"
          containerClassname={styles.numberInput}
          placeholder="/CIDR"
        />
      </div>
      {areInputsValid ? (
        <div className={styles.binaryViewsContainer}>
          <p className={styles.binaryViewContainerTitle}>
            Vija e zeze eshte prefiksi /{cidr}: {cidr} bite rrjeti dhe{" "}
            {32 - cidr} bite hosti
          </p>
          <div className={styles.singleBinaryViewContainer}>
            <p className={styles.binaryLabel}>
              Adresa IP : <span>{ipAddress}</span>
            </p>
            <BinaryView
              borrowedBitsSize={null}
              cidr={cidr}
              ipAddress={ipAddress}
              subnetMask={subnetMask}
              displayLegends={false}
              compact
            />
          </div>
          <div className={styles.singleBinaryViewContainer}>
            <p className={styles.binaryLabel}>
              Subnet Mask : <span>{subnetMask}</span>
            </p>
            <BinaryView
              borrowedBitsSize={null}
              cidr={cidr}
              ipAddress={subnetMask}
              subnetMask={subnetMask}
              displayLegends={false}
              compact
            />
          </div>
          {networkId && wildCardMask && (
            <>
              <div className={styles.sectionDivider}>
                <div className={styles.sectionLabelContainer}>
                  <p className={styles.sectionLabel}>AND</p>
                </div>
                <div className={styles.line} />
              </div>
              <div className={styles.singleBinaryViewContainer}>
                <p className={styles.binaryLabel}>
                  Network ID{" "}
                  <span className={styles.helper}>
                    {"      "}
                    {"("}IP AND Mask{")"}
                  </span>{" "}
                  : <span>{networkId}</span>
                </p>
                <BinaryView
                  borrowedBitsSize={null}
                  cidr={cidr}
                  ipAddress={networkId}
                  subnetMask={subnetMask}
                  displayLegends={false}
                  compact
                />
              </div>
              <div className={styles.singleBinaryViewContainer}>
                <p className={styles.binaryLabel}>
                  Wildcard Mask{" "}
                  <span className={styles.helper}>
                    {"      "}
                    {"("}NOT Mask{")"}
                  </span>{" "}
                  : <span>{wildCardMask}</span>
                </p>
                <BinaryView
                  borrowedBitsSize={null}
                  cidr={cidr}
                  ipAddress={subnetMask}
                  subnetMask={subnetMask}
                  displayLegends={false}
                  compact
                />
              </div>
            </>
          )}
          {broadcastId && (
            <>
              <div className={styles.sectionDivider}>
                <div className={styles.sectionLabelContainer}>
                  <p className={styles.sectionLabel}>OR</p>
                </div>
                <div className={styles.line} />
              </div>
              <div className={styles.singleBinaryViewContainer}>
                <p className={styles.binaryLabel}>
                  Broadcast ID{" "}
                  <span className={styles.helper}>
                    {"      "}
                    {"("}Network OR Wildcard{")"}
                  </span>{" "}
                  : <span>{broadcastId}</span>
                </p>
                <BinaryView
                  borrowedBitsSize={null}
                  cidr={cidr}
                  ipAddress={subnetMask}
                  subnetMask={subnetMask}
                  displayLegends={false}
                  compact
                />
              </div>
            </>
          )}
        </div>
      ) : (
        <div className={styles.invalidInputsContainer}>
          <p className={styles.invalidInputsLabel}>
            Vendosni Subnet Mask dhe Adrese IP valide
          </p>
        </div>
      )}
      {areInputsValid && (
        <div className={styles.resultsContainer}>
          <div className={styles.result}>
            <p className={styles.resultTitle}>Klasa</p>
            <p className={styles.resultValue}>{findIpClass().value}</p>
            <p className={styles.footer}>{findIpClass().label}</p>
          </div>
          <div className={styles.result}>
            <p className={styles.resultTitle}>Lloji</p>
            <p className={styles.resultValue}>{findIpType(ipAddress).type}</p>
            <p className={styles.footer}>
              Bie ne rangun privat {findIpType(ipAddress).start}
            </p>
          </div>
          <div className={styles.result}>
            <p className={styles.resultTitle}>Hoste te perdorshem</p>
            <p className={styles.resultValue}>{2 ** (32 - cidr) - 2}</p>
            <p className={styles.footer}>
              2<sup>{32 - cidr}</sup> - 2, nga {32 - cidr} bite hosti
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
