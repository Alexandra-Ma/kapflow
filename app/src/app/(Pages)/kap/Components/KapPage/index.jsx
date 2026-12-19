'use client'

import KapForm from '../KapForm'
import styles from './styles.module.css'

const KapPage = ({kap}) => {
    return <div className={styles.pageContainer} style={{ backgroundImage: `url(${kap.bgUrl})` }}>
        <div className={styles.content}>
            <KapForm kap={kap} accountId={kap.account._id} />
        </div>
    </div>
}

export default KapPage