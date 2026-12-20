import styles from "./styles.module.scss";
import type { InputHTMLAttributes } from "react";

type Props = {
  label: string | null;
  containerClassname: string | null;
} & InputHTMLAttributes<HTMLInputElement>;

export default function CustomInput(props: Props) {
  const { label, containerClassname, className, ...inputProps } = props;

  return (
    <div
      className={[styles.inputContainer, containerClassname]
        .filter(Boolean)
        .join(" ")}
    >
      {label && <label className={styles.label}>{label}</label>}
      <input
        {...inputProps}
        className={[styles.input, className].filter(Boolean).join(" ")}
      />
    </div>
  );
}
