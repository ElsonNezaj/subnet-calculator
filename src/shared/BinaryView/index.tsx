import { Fragment, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  convertDecimalToBinary,
  isIpAddressValid,
  isSubnetmaskValid,
} from "../../utils";
import styles from "./styles.module.scss";

type Span = { left: number; width: number };
type Spans = {
  top: number;
  net: Span;
  borrowed: Span | null;
  host: Span | null;
};

type IProps = {
  ipAddress: string;
  subnetMask: string;
  cidr: number | null;
  borrowedBitsSize: number | null;
  displayLegends?: boolean;
  // Smaller bits and spacing, for stacking many BinaryViews.
  compact?: boolean;
};

export default function BinaryView({
  cidr,
  ipAddress,
  subnetMask,
  borrowedBitsSize,
  displayLegends = true,
  compact = false,
}: IProps) {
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

  // Borrowed bits sit right after the network bits; never more than the host
  // bits there are.
  const borrowed = cidr
    ? Math.max(0, Math.min(borrowedBitsSize ?? 0, 32 - cidr))
    : 0;
  const hostStart = (cidr ?? 0) + borrowed;

  const bitClassName = (index: number) => {
    if (!cidr || index < cidr) return styles.ipBlock;
    if (index < hostStart) return `${styles.ipBlock} ${styles.borrowedBlock}`;
    return `${styles.ipBlock} ${styles.hostBlock}`;
  };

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
        borrowed: borrowed > 0 ? span(cidr, hostStart - 1) : null,
        host: hostStart < 32 ? span(hostStart, 31) : null,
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
  }, [cidr, showBits, ipAddress, borrowed, hostStart]);

  return (
    <div
      className={
        compact ? `${styles.container} ${styles.compact}` : styles.container
      }
    >
      {isIpAddressValid(ipAddress) && isSubnetmaskValid(subnetMask) && cidr ? (
        <>
          {displayLegends && (
            <div className={styles.header}>
              <p className={styles.ipLabel}>
                {ipAddress}/{cidr} ne binar
              </p>

              <div className={styles.legendContainer}>
                <div className={styles.legend}>
                  <div className={styles.net} />
                  <p className={styles.legendLabel}>bit rrjeti</p>
                </div>
                {borrowed > 0 && (
                  <div className={styles.legend}>
                    <div className={styles.borrowed} />
                    <p className={styles.legendLabel}>bit i huazuar</p>
                  </div>
                )}
                <div className={styles.legend}>
                  <div className={styles.host} />
                  <p className={styles.legendLabel}>bit hosti</p>
                </div>
              </div>
            </div>
          )}
          <div ref={bitsWrapperRef} className={styles.bitsWrapper}>
            <div className={styles.ipContainer}>
              {binaryIpAddres.map((bit, index) => {
                const isOctetEnd = (index + 1) % 8 === 0;
                const isLastBit = index === binaryIpAddres.length - 1;
                return (
                  <Fragment key={index}>
                    {index === cidr && <div className={styles.divider} />}
                    <div className={bitClassName(index)}>{bit}</div>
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
                {spans.borrowed && (
                  <>
                    <div
                      className={`${styles.rangeBar} ${styles.borrowedBar}`}
                      style={{ top: spans.top, ...spans.borrowed }}
                    />
                    <p
                      className={`${styles.rangeLabel} ${styles.borrowedLabel}`}
                      style={{ top: spans.top + 8, ...spans.borrowed }}
                    >
                      {borrowed} te huazuar
                    </p>
                  </>
                )}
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
                      {32 - hostStart} bite hosti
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
