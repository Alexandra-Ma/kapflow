
import Page403 from '@/app/Components/errors/Page403';
import { notFound } from 'next/navigation';
import '../../../globals.css';
import KapForm from '../Components/KapForm';
import KapPage from '../Components/KapPage';
import styles from './styles.module.css';

const Kap = async ( allParams ) => {

    const data = await getData(allParams.params)

    const queryParams = allParams.searchParams || null
    const iframe = queryParams && queryParams.iframe === 'true'

    if (data) {
        const kap = data.kap
        const isLimitReached = data?.isLimitReached === true || data.isLimitReached === undefined
        const isUnpaidBills = data.isUnpaidBills === true || data.isUnpaidBills === undefined
        
        if(isLimitReached || isUnpaidBills) return <Page403 />

        // increment views
        const result = await fetch(`${process.env.API_URL}/api/kap/views/${kap.id}`, { 
            method: 'PUT',
            headers: {
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache',
                'Expires': '0',
                'ETag': Date.now(), 
            }
        })

        return iframe ? 
            <div className={styles.iframe}><KapForm kap={kap} accountId={kap.account._id} iframe={true} /></div> 
            : <KapPage kap={kap} iframe={false}/>

    }

    return notFound()
};

export default Kap;


async function getData(params) {

    const timestampNow = Date.now();

    const kapResponse = await fetch(`${process.env.API_URL}/api/kap/${params.id}`, {
        method: 'GET',
        headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache',
            'Expires': '0',
            'ETag': timestampNow, 
        },
    })

    if (!kapResponse.ok) return

    const kap = await kapResponse.json()

    const isLimitReachedResponse = await fetch(`${process.env.API_URL}/api/account/check-limit/kap/${params.id}`, {
        method: 'GET',
        headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache',
            'Expires': '0',
            'ETag': timestampNow, 
        },
    })

    if(!isLimitReachedResponse) return

    const isLimitReached = await isLimitReachedResponse.json()
    console.log("isLimitReached next", isLimitReached)
    
    return {kap: kap, isLimitReached : isLimitReached.isLimitReached, isUnpaidBills: isLimitReached.isUnpaidBills}

}



