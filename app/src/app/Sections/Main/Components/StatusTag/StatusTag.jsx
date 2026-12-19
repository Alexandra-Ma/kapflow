import styles from "./styles.module.css";

const StatusTag = ({ text, theme="info" }) => {

  const allowedThemes = ["success", "danger", "warning", "info"]
  if(!allowedThemes.includes(theme)) throw new Error(`theme "${theme}" is not allowed, allowed theme are : ${allowedThemes}`)
  
  const tagStyles = `${styles.tag} ${styles[theme]}`

  return <div className={tagStyles}>{text}</div>;
};

export default StatusTag;