import styles from "./styles.module.scss";

export default function HostetUsable() {
  return (
    <div className={styles.container}>
      <p className={styles.header}>Hostet e perdorshem ne nje rrjet</p>
      <p className={styles.subText}>
        Shkruaj Network ID. Nese e le masken bosh, merret maska e klases se
        adreses.
      </p>
      <div className={styles.inputsContainer}></div>
    </div>
  );
}
