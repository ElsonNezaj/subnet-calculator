import {
  lazy,
  Suspense,
  type ComponentType,
  type LazyExoticComponent,
} from "react";
import useNavigationStore from "../../store/useNavigationStore";
import styles from "./styles.module.scss";

const SHELL_CONTENT: Record<string, LazyExoticComponent<ComponentType>> = {
  network: lazy(() => import("../NetworkBroadcast")),
  hostet: lazy(() => import("../HostetUsable")),
  subnete: lazy(() => import("../Subnetting/Content")),
  binar: lazy(() => import("../BinarySteps")),
  vizualizim: lazy(() => import("../Visualisation/Content")),
};

export default function TabContentShell() {
  const selectedTab = useNavigationStore((s) => s.currentTab);
  const Content = SHELL_CONTENT[selectedTab];
  return (
    <div className={styles.container}>
      <Suspense fallback={null}>{Content && <Content />}</Suspense>
    </div>
  );
}
