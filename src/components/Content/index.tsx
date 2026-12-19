import TabContentShell from "../TabContentShell";
import Tabs from "../Tabs";
import style from "./styles.module.scss";

export default function Container() {
  return (
    <div className={style.container}>
      <div className={style.header}>
        <p className={style.title}>Subnet Calculator</p>
        <p className={style.lenda}>Rjeta Kompjuterike</p>
      </div>
      <Tabs />
      <TabContentShell />
    </div>
  );
}
