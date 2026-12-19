import React from 'react';
import styles from './styles.module.css'

const Loader = ({ options }) => {

    return (
        <div className={options?.noFullPage ? styles.loaderContainerNoFullPage : styles.loaderContainer}>
            <div className={styles.loader}></div>
        </div>
    );
};

export default Loader;