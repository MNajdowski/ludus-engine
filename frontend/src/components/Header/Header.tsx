import styles from "./Header.module.css";
import useProjectStore from "../../store/useProject";

const Header = () => {
  const count = useProjectStore((state) => state.count);
  const increment = useProjectStore((state) => state.increment);

  console.log(count)

  return <header className={styles.headerContainer}>header</header>;
};

export default Header;
