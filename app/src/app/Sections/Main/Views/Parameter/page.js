'use client'
import React, { useState } from 'react';
import styles from './styles.module.css';
import Invoices from './Views/Invoices';
import Integration from './Views/Integration';

const Parameter = () => {

    // params router logic
    const [active, setActive] = useState('invoices');


    const navigation = (e) => {
        const view = e.target.getAttribute('name')
        setActive(view)
    }

    return (
        <div className={styles.containerParam}>
            <div className={styles.submenu}>
                <div name="invoices" onClick={navigation} className={active === 'invoices' ? styles.active : ""}>Facturation</div>
                <div name="integration" onClick={navigation} className={active === 'integration' ? styles.active : ""}>Intégration</div>
            </div>
            {active === 'invoices' && <Invoices />}
            {active === 'integration' && <Integration />}

        </div>
    );
};

export default Parameter;
