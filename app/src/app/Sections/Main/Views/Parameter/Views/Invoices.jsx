import React from 'react';
import Profil from '../Components/Profil/Profil';
import MethodPayment from '../Components/MethodPayment/MethodPayment';
import InvoicesList from '../Components/InvoicesList/InvoicesList';
import styles from '../styles.module.css'

const Invoices = () => {
    return (
        <div className={styles.container}>
        <div className={styles.flexContainer}>
            <Profil />
            <MethodPayment/>
        </div>
        <InvoicesList/>
    </div>
    );
};

export default Invoices;