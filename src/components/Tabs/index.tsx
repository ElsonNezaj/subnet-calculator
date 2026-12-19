import useNavigationStore from "../../store/useNavigationStore";
import styles from "./styles.module.scss";

const NAVIGATION_TABS: { label: string; value: string }[] = [
  {
    label: "Network & Broadcast",
    value: "network",
  },
  {
    label: "Hostet e perdorshem",
    value: "hostet",
  },
  {
    label: "Ndarja ne subnete",
    value: "subnete",
  },
  {
    label: "Hapat ne binar",
    value: "binar",
  },
];

export default function Tabs() {
  const currentTab = useNavigationStore((s) => s.currentTab);
  const handleTabSelect = useNavigationStore((s) => s.handleTabSelect);
  return (
    <div className={styles.tabsContainer}>
      {NAVIGATION_TABS.map((item, index) => (
        <div
          key={item.value}
          onClick={() => handleTabSelect(item.value)}
          className={`${styles.option} ${currentTab === item.value && styles.selectedTab}`}
        >
          <div className={styles.indexContainer}>
            {String.fromCharCode(index + 1 + 96)}
          </div>
          <p className={styles.label}>{item.label}</p>
        </div>
      ))}

      <div
        onClick={() => handleTabSelect("vizualizim")}
        className={`${styles.option} ${currentTab === "vizualizim" && styles.selectedTab}`}
      >
        <p className={styles.label}>Vizualizim</p>
      </div>
    </div>
  );
}
