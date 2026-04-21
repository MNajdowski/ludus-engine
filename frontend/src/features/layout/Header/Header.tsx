import styles from "./Header.module.css";
import useProjectStore from "../../../store/useProject";

const Header = () => {
  const { project } = useProjectStore();

  return (
    <header className={styles.headerContainer}>
      <div className={styles.logoSection}>
        <img src="/favicon.png" className={styles.logoIcon} alt="Logo" />
        <span className={styles.appName}>LUDUS ENGINE</span>
      </div>
      <div className={styles.projectSection}>
        <span className={styles.projectName}>{project?.name}</span>
      </div>
    </header>
  );
};

export default Header;
