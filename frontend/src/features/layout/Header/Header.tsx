import React from 'react';
import { useNavigate } from "react-router-dom";
import styles from "./Header.module.css";
import useProjectStore from "../../../store/useProject";
import { ChevronRight } from "lucide-react";

const Header = () => {
  const navigate = useNavigate();
  const { project } = useProjectStore();

  return (
    <header className={styles.headerContainer}>
      <div className={styles.logoSection} onClick={() => navigate("/")} style={{ cursor: 'pointer' }}>
        <img src="/favicon.png" className={styles.logoIcon} alt="Logo" />
        <span className={styles.appName}>LUDUS ENGINE</span>
      </div>
      
      {project && (
          <div className={styles.projectSection}>
            <ChevronRight size={14} className={styles.separator} />
            <span className={styles.projectName}>{project.name}</span>
          </div>
      )}
    </header>
  );
};

export default Header;
