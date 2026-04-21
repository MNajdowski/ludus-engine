import React from 'react';
import styles from './WelcomeScreen.module.css';

const WelcomeScreen: React.FC = () => {
  return (
    <div className={styles.welcomeContainer}>
      <img src="/favicon.png" className={styles.logo} alt="Ludus Logo" />
      <h1 className={styles.title}>Welcome to Ludus Engine</h1>
      <p className={styles.subtitle}>
        Select a resource from the explorer or a tab to begin work.
      </p>
      
      <div className={styles.shortcutHint}>
        Tip: Right-click folders to create new resources.
      </div>
    </div>
  );
};

export default WelcomeScreen;
