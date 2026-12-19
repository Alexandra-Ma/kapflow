import { getPaks } from '@/services/pak';
import { getPakFeatures } from '@/services/pakFeatures';
import { getPakVariations } from '@/services/pakVariations';
import { createContext, useEffect, useState } from 'react';


export const CockpitContext = createContext();

export const CockpitProvider = ({ children }) => {

    const [paks, setPaks] = useState([])
    const [variations, setVariations] = useState([])
    const [features, setFeatures] = useState([])
    const [test, setTest] = useState('test')

    useEffect(() => {
        getPaksFromDb()
        getVariationsFromDb()
        getFeaturesFromDb()
    }, [])
    
    const getPaksFromDb = () => {
        getPaks()
        .then(res => setPaks(res))
        .catch(err =>  console.log(err))
    }

    const getVariationsFromDb = () => {
        getPakVariations()
        .then(res => setVariations(res))
        .catch(err =>  console.log(err))
    }

    const getFeaturesFromDb = () => {
        getPakFeatures()
        .then(res => setFeatures(res))
        .catch(err =>  console.log(err))
    }

    return (
        <CockpitContext.Provider value={{
            test, setTest, 
            variations, setVariations,
            features, setFeatures,
            paks, setPaks}}>
            {children}
        </CockpitContext.Provider>
    )
}



