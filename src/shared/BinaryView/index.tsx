import { Fragment, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  convertDecimalToBinary,
  isIpAddressValid,
  isSubnetmaskValid,
} from "../../utils";
import styles from "./styles.module.scss";

type Span = { left: number; width: number };
type Spans = { top: number; net: Span; host: Span | null };

type IProps = {
  ipAddress: string;
  subnetMask: string;
  cidr: number | null;
};

export default function BinaryView({ cidr, ipAddress, subnetMask }: IProps) {
  const binaryIpAddres = useMemo(() => {
    const ipParts = ipAddress.split(".");
    let binaryAddress = "";
    ipParts.forEach((item) => {
      const binaryOctate = convertDecimalToBinary(Number(item));
      binaryAddress = binaryAddress + binaryOctate;
    });
    return binaryAddress.split("");
  }, [ipAddress]);

  // Underline bars: measure where the bit blocks were laid out and draw one bar
  // under the network bits and one under the host bits.
  const bitsWrapperRef = useRef<HTMLDivElement>(null);
  const [spans, setSpans] = useState<Spans | null>(null);
  const showBits =
    isIpAddressValid(ipAddress) && isSubnetmaskValid(subnetMask) && !!cidr;

  useLayoutEffect(() => {
    const wrapper = bitsWrapperRef.current;
    if (!wrapper || !cidr) return;

    const measure = () => {
      const blocks = wrapper.querySelectorAll<HTMLElement>(
        `.${styles.ipBlock}`,
      );
      if (blocks.length < 32) return;
      const base = wrapper.getBoundingClientRect();
      const rect = (i: number) => blocks[i].getBoundingClientRect();
      const span = (from: number, to: number): Span => ({
        left: rect(from).left - base.left,
        width: rect(to).right - rect(from).left,
      });
      setSpans({
        top: rect(0).bottom - base.top + 6,
        net: span(0, cidr - 1),
        host: cidr < 32 ? span(cidr, 31) : null,
      });
    };

    // ResizeObserver calls measure once right away, then on every resize.
    // Observe the blocks too: their size can change (styles applied late,
    // font load, gap change) while the wrapper keeps the same size.
    const observer = new ResizeObserver(measure);
    observer.observe(wrapper);
    wrapper
      .querySelectorAll<HTMLElement>(`.${styles.ipBlock}`)
      .forEach((block) => observer.observe(block));
    return () => observer.disconnect();
  }, [cidr, showBits, ipAddress]);

  return (
    <div className={styles.container}>
      {isIpAddressValid(ipAddress) && isSubnetmaskValid(subnetMask) && cidr ? (
        <>
          <div className={styles.header}>
            <p className={styles.ipLabel}>
              {ipAddress}/{cidr} ne binar
            </p>
            <div className={styles.legendContainer}>
              <div className={styles.legend}>
                <div className={styles.net} />
                <p className={styles.legendLabel}>bit rrjeti</p>
              </div>
              <div className={styles.legend}>
                <div className={styles.host} />
                <p className={styles.legendLabel}>bit hosti</p>
              </div>
            </div>
          </div>
          <div ref={bitsWrapperRef} className={styles.bitsWrapper}>
            <div className={styles.ipContainer}>
              {binaryIpAddres.map((bit, index) => {
                const isOctetEnd = (index + 1) % 8 === 0;
                const isLastBit = index === binaryIpAddres.length - 1;
                return (
                  <Fragment key={index}>
                    {index === cidr && <div className={styles.divider} />}
                    <div
                      className={`${styles.ipBlock} ${index + 1 > cidr && styles.hostBlock}`}
                    >
                      {bit}
                    </div>
                    {isOctetEnd && !isLastBit && (
                      <div className={styles.emptyBlock} />
                    )}
                  </Fragment>
                );
              })}
            </div>
            {spans && (
              <>
                <div
                  className={`${styles.rangeBar} ${styles.netBar}`}
                  style={{ top: spans.top, ...spans.net }}
                />
                <p
                  className={`${styles.rangeLabel} ${styles.netLabel}`}
                  style={{ top: spans.top + 8, ...spans.net }}
                >
                  {cidr} bite rrjeti
                </p>
                {spans.host && (
                  <>
                    <div
                      className={`${styles.rangeBar} ${styles.hostBar}`}
                      style={{ top: spans.top, ...spans.host }}
                    />
                    <p
                      className={`${styles.rangeLabel} ${styles.hostLabel}`}
                      style={{ top: spans.top + 8, ...spans.host }}
                    >
                      {32 - cidr} bite hosti
                    </p>
                  </>
                )}
              </>
            )}
          </div>
        </>
      ) : (
        <div className={styles.infoContainer}>
          <p className={styles.infoText}>
            Vendosni Subnet Mask dhe IP Address valide
          </p>
        </div>
      )}
    </div>
  );
}
