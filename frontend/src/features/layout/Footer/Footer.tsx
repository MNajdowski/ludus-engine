import styles from "./Footer.module.css"

const Footer = () => {
    return <footer className={styles.footerContainer}><span className={styles.copyright}>© {new Date().getFullYear()} Marek Najdowski</span></footer>
}

export default Footer