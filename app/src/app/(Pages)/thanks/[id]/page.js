import { notFound } from 'next/navigation'
import ThankYouPage from '../Section/ThankYouPage'

const Page = async allParams => {

    const kap = await getKap(allParams.params.id)

    const { firstname } = allParams.searchParams


    if(kap) return <ThankYouPage kap={kap} firstname={firstname} />
    return notFound()
}

async function getKap(kapId) {
    
    if(!kapId) return

    const kapResponse = await fetch(`${process.env.API_URL}/api/kap/${kapId}`, {method: 'GET'})

    if(!kapResponse.ok) return

    const kap = await kapResponse.json()

    return kap
}


export default Page;
