
import React from 'react';
import styles from './styles.module.css';

const ProgressBar = ({percent}) => {

    const width = (percent || 0) + "%";

    return (
        <div className={styles.progressContainer}>
            <div style={{width:width}} className={styles.progressBar}></div>
        </div>
    );
};

export default ProgressBar;