import { useEffect, useMemo, useState } from "react";
import BinaryView from "../../shared/BinaryView";
import CustomInput from "../../shared/CustomInput";
import useSubnettingStore from "../../store/useSubnettingStore";
import {
  calculateSubnetMaskFromCidr,
  findBorrowedBitsAndSubnetNumber,
  findNetworkIdBroadCastId,
  findSubnettingData,
  formAddressFromOctates,
  isCidrValid,
  isIpAddressValid,
  isSubnetCountValid,
  isSubnetmaskValid,
  type SubnettingData,
} from "../../utils";
import styles from "./styles.module.scss";

export default function Subnetting() {
  const networkId = useSubnettingStore((s) => s.networkId);
  const cidr = useSubnettingStore((s) => s.cidr);
  const subnetMask = useSubnettingStore((s) => s.subnetMask);
  const requestedSubnetSize = useSubnettingStore((s) => s.requestedSubnetSize);

  const handleNetwrokId = useSubnettingStore((s) => s.handleNetworkdId);
  const handleCidr = useSubnettingStore((s) => s.handleCidr);
  const handleRequestedSubnetSize = useSubnettingStore(
    (s) => s.handleRequestedSubnetSize,
  );

  const [cidrInput, setCidrInput] = useState(cidr === null ? "" : String(cidr));

  const {
    borrowed,
    borrowedError,
    newPrefix,
    subnetSize,
    totalHosts,
    useableHosts,
  } = findBorrowedBitsAndSubnetNumber(requestedSubnetSize, cidr);

  const resultsData = [
    {
      header: "Bite te huazuar",
      value: borrowed,
      footer: (
        <>
          2<sup>{borrowed}</sup> = {2 ** borrowed} subnete, mjaftojne per{" "}
          {requestedSubnetSize}
        </>
      ),
    },
    {
      header: "Prefiksi i ri",
      value: `/${newPrefix}`,
      footer: `Maska ${formAddressFromOctates(calculateSubnetMaskFromCidr(newPrefix)?.split(".") ?? [])}`,
    },
    {
      header: "Subnete gjithsej",
      value: subnetSize,
      footer: `${requestedSubnetSize} te kerkuara dhe ${subnetSize - (requestedSubnetSize ?? 0)} rezerve`,
    },
    {
      header: "Hoste ne cdo subnet",
      value: useableHosts,
      footer: `${totalHosts} adresa , pa dy te rezervuara`,
    },
  ];

  const handleNetworkIdChange = (value: string) => {
    handleNetwrokId(value);
  };

  const handleCidrChange = (value: string) => {
    setCidrInput(value);
    const parsed = Number(value);
    handleCidr(value !== "" && isCidrValid(parsed) ? parsed : null);
  };

  const handleSubnetSizeChange = (value: string) => {
    if (value === "") {
      handleRequestedSubnetSize(null);
    } else {
      handleRequestedSubnetSize(Number(value));
    }
  };

  // BACKSTAGE NETWORK ID CONVERSION //
  const isInputValid =
    isIpAddressValid(networkId) && isSubnetmaskValid(subnetMask) && !!cidr;

  const realNetworkId = isInputValid
    ? findNetworkIdBroadCastId(networkId, cidr, "network")
    : networkId;

  const isHostAddress = isInputValid && realNetworkId !== networkId;
  // BACKSTAGE NETWORK ID CONVERSION //

  const cidrError = cidrInput !== "" && !isCidrValid(Number(cidrInput));
  const subnetCountError =
    requestedSubnetSize !== null && !isSubnetCountValid(requestedSubnetSize);

  const canSubnet =
    isInputValid && isSubnetCountValid(requestedSubnetSize) && !borrowedError;
  const fitsInNetwork =
    canSubnet && (requestedSubnetSize ?? 0) <= 2 ** (30 - (cidr ?? 0));

  const subnets = useMemo(() => {
    const rows: SubnettingData[] = [];
    if (!fitsInNetwork) return rows;
    let startIp = realNetworkId;
    for (let i = 0; i < subnetSize; i++) {
      const rowData = findSubnettingData(startIp, 32 - newPrefix);
      rows.push(rowData);
      startIp = rowData.nextStartIp;
    }
    return rows;
  }, [fitsInNetwork, realNetworkId, subnetSize, newPrefix]);

  useEffect(() => {
    subnets.forEach((row) => console.log(row));
    if (subnets.length < subnetSize && subnets.length > 0) {
      console.log(
        `Shfaqen ${subnets.length} subnetet e para nga ${subnetSize} gjithsej`,
      );
    }
  }, [subnets, subnetSize]);

  return (
    <div className={styles.container}>
      <p className={styles.title}>Ndarja ne subnete</p>
      <p className={styles.subtitle}>
        Subnetet krijohen duke huazuar bit nga pjesa e host. Bitet e huazuara
        behen pjese e rrjetit
      </p>
      <div className={styles.inputsContainer}>
        <CustomInput
          label="Network ID"
          containerClassname={styles.input}
          placeholder="Shkruani nje Network ID"
          value={networkId}
          onChange={(e) => handleNetworkIdChange(e.target.value)}
          type="text"
        />
        <CustomInput
          label="Prefix (CIDR)"
          containerClassname={styles.numberInput}
          placeholder="/CIDR"
          value={cidrInput}
          onChange={(e) => handleCidrChange(e.target.value)}
          type="number"
          max={32}
          min={1}
        />
        <CustomInput
          label="Numri i subneteve"
          containerClassname={styles.numberInput}
          value={requestedSubnetSize ?? ""}
          onChange={(e) => handleSubnetSizeChange(e.target.value)}
          type="number"
          min={1}
          step={1}
        />
      </div>
      {isHostAddress && (
        <p className={styles.subTitle}>
          {networkId} nuk eshte Network ID, por nje adrese hosti. Network ID i
          rrjetit te saj eshte {realNetworkId}/{cidr}.
        </p>
      )}
      <>
        {canSubnet ? (
          <>
            <BinaryView
              cidr={cidr}
              ipAddress={realNetworkId}
              subnetMask={subnetMask}
              borrowedBitsSize={borrowed}
            />
            {!fitsInNetwork ? (
              <p className={styles.prefixIssue}>
                Vlerat e input jane te pavlefshme per te kryer subnetimin. Per{" "}
                {requestedSubnetSize} subnete duhet nje rrjet me i madh
              </p>
            ) : (
              <>
                <div className={styles.resultsContainer}>
                  {resultsData.map((result, index) => (
                    <div key={index} className={styles.result}>
                      <p className={styles.resultTitle}>{result.header}</p>
                      <p className={styles.resultValue}>{result.value}</p>
                      <p className={styles.footer}>{result.footer}</p>
                    </div>
                  ))}
                </div>
                {newPrefix > 30 ? (
                  <p className={styles.prefixIssue}>
                    {newPrefix > 32
                      ? `${requestedSubnetSize} subnete jane me shume se sa lejon ${realNetworkId}/${cidr}.`
                      : `${requestedSubnetSize} subnete kerkojne prefiks /${newPrefix}. Prefiksat /31 dhe /32 nuk kane hoste te perdorshem ne subnetim real. Nga ${realNetworkId}/${cidr} mund te krijosh maksimumi ${2 ** (30 - cidr)} subnete (/30, me 2 hoste secili)`}
                  </p>
                ) : (
                  <></>
                )}
              </>
            )}
          </>
        ) : (
          <div className={styles.inputErrors}>
            <p className={styles.errorLabel}>
              Ndarja ne subnete per input e dhene nuk mund te behet. Sigurohuni
              qe input jane te sakte!
            </p>
            {cidrError && (
              <p className={styles.subError}>
                Prefiksi duhet te jete numer i plote nga 1 deri ne 32
              </p>
            )}
            {subnetCountError && (
              <p className={styles.subError}>
                Numri i subneteve duhet te jete numer i plote, te pakten 1
              </p>
            )}
            {borrowedError && (
              <p className={styles.subError}>
                Nuk ka mjaftueshem host bits per te kryer subnetimin
              </p>
            )}
          </div>
        )}
      </>
    </div>
  );
}
