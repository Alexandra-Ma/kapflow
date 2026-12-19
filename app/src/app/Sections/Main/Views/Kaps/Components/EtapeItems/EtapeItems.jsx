import React from 'react';
import styles from './styles.module.css';

const EtapeItems = ({ currentStep, stepContent }) => {


    return (
        <div className={styles.etapsItems}>
            {[1, 2, 3, 4].map((step) => (
                <div key={step} className={styles.containerItems}>
                    <button
                        className={step === currentStep ? `${styles.active} ${styles.button}` : styles.button}
                    >
                        {step}
                    </button>
                    <div className={styles.titleEtape}>
                        <div className={`${styles.stepNumberTitle} ${step === currentStep ? styles.stepNumberTitleActive : ''}`}>
                            <p className={`${styles.etape} ${step === currentStep ? styles.activeText : ''}`}>
                                Etape {step}
                            </p>
                        </div>
                        <div className={styles.step}>
                            <p>{stepContent[step - 1]}</p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default EtapeItems;