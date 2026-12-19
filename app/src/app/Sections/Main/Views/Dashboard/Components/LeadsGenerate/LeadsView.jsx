'use client'
import Button from '@/app/Components/Button/Button';
import Dropdown from '@/app/Components/Dropdown/Dropdown';
import useAccount from '@/app/Hook/useAccount';
import Table from '@/app/Sections/Main/Components/Table/Table';
import globalStyle from '@/app/styles/globals.module.css';
import { useEffect, useState } from 'react';
import { CSVLink } from 'react-csv';
import styles from './styles.module.css';

const LeadsView = () => {

    const { contactsFormatted, isPakActive, kaps } = useAccount()

    const [contactsToDisplay, setContactsToDisplay] = useState([])
    const [kapsToDisplay, setKapsToDisplay] = useState([])
    const [filters, setFilters] = useState({ kap: null })

    useEffect(() => {
        setContactsToDisplay(contactsFormatted);
        if (kaps) {
            const kapList = kaps.slice()
            kapList.unshift({ id: "Tous", name: "Tous" })
            setKapsToDisplay(kapList)
        }
    }, [contactsFormatted]);

    const tableData = {
        "PRÉNOM NOM": "fullname",
        "DATE": "createdAt",
        "TÉLÉPHONE": "phone",
        "EMAIL": "email",
        "KAP": "kapName",
        "VU": "resourcesViews"
    }

    const csvData = () => {
        const data = [["Fullname", "Date", "Email", "Téléphone", "Kap"]]
        contactsToDisplay && data.push(...contactsToDisplay.map(({ fullname, createdAt, email, phone, kapName }) => [fullname, createdAt, email, phone, kapName]))
        return data
    }

    const filterContacts = filters => {
        const filteredContacts = contactsFormatted.filter(contact => {
            const { kap } = filters
            const kapCondition = kap === "Tous" || kap === null || contact.kapName === kap
            return kapCondition
        })
        setContactsToDisplay(filteredContacts)
    }

    const selectKap = kap => {
        const updatedFilters = { ...filters, kap: kap.name }
        setFilters(updatedFilters)
        filterContacts(updatedFilters)
    }

    return (
        <div className={styles.leadsGenerateContent}>

            <div className={styles.titleContent}>
                <h2>Vos Leads générés</h2>
                <div className={styles.btn}>
                    {
                        isPakActive ?
                            <CSVLink data={csvData()} filename="leads.csv" className={globalStyle.buttonDefault}>
                                Exporter
                            </CSVLink>
                            : <Button variant="buttonDisabled">Exporter</Button>
                    }

                </div>
            </div>
            <div className={styles.filters}>
                <div className={styles.filter}>
                    <Dropdown triggerText={filters?.kap ? filters.kap : "Filtrer par kap"} onSelect={selectKap} tag="Kap">
                        {kapsToDisplay && kapsToDisplay.map((kap, key) => <div className={`${styles.dropdownLine} ${kap.name === filters.kap && styles.active}`} key={key} option={kap}>{kap.name}</div>)}
                    </Dropdown>
                </div>
            </div>

            <Table tableData={tableData} items={contactsToDisplay}></Table>

            {
                !contactsFormatted && (
                    <div className={styles.messageKap}>
                        <p>Aucun lead généré :(.</p>
                        <p>Créez votre premier kap pour débuter.</p>
                    </div>
                )
            }


        </div>
    );
};
export default LeadsView;