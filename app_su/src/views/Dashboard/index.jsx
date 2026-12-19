import { CockpitContext, CockpitProvider } from "@/contexts/CockpitContext";
import { updatePak } from "@/services/pak";
import { useContext, useEffect, useState } from "react";

const Dashboard = () => {

    // get datas
    
    return (
        <CockpitProvider>
            <div>
                {/* navigation + avatar + logout */}
                <View/>
                {/* content */}
            </div>
        </CockpitProvider>

    );
}

export default Dashboard;

const View = () => {

    const {paks} = useContext(CockpitContext)
    const [pak, setPak] = useState(null)

    const getFeatureName = feature => {
        let normalized =""
        switch (feature.feature.name) {
            case "sms_sendername":
                normalized = "Expéditeur SMS"
                break;
            case "webhook":
                normalized = "Webhook"
                break;
            case "facebook_forms":
                normalized = "Facebook forms"
                break;
            case "query_parameters":
                normalized = "Query parameters"
                break;
            default:
                break;
        }
        return normalized
    }

    const handlePakClick = (pak) => {
        setPak(pak)
    }
    
    return (
        <div>
            <h1>Gestion des Paks</h1>

            <div>
                <h2>Liste des paks</h2>
                <div>
                    {/* <PakList/> */}
                    {paks.map(pak => <div key={pak.id}>
                            <div>nom : {pak.name}</div>
                            <div>Features : {pak.features.filter(f => f.isActive).map(f => getFeatureName(f)).join(', ')}</div>
                            <div>Variations : {pak.variations.map(v => v.name).join(' / ')}</div>
                            <button onClick={() => handlePakClick(pak)}>Voir/modifier</button>
                        </div>
                        )}
                </div>

                <div>
                    <PakView pakData={pak}/>
                </div>
            </div>
        </div>)
}

const PakView = ({pakData}) => {


    const [pouet, setPouet] = useState(pakData)

    const handleChange = (e) => {
        setPouet({...pouet, [e.target.name]: e.target.value})
    }

    useEffect(() => {
        setPouet(pakData)
    
    },[pakData])

    const handleSave = () => {
        console.log('save')
        console.log(pouet)
        updatePak(pouet.id, pouet)
        .then(res => console.log(res))
        .catch(err => console.log(err))
    }

    return (
        <>
        pouet
        {
            pouet && 
            <div>
                <h2>Voir / modifier un Pak</h2>
                <input type="text" placeholder="nom" name="name" value={pouet.name} onChange={handleChange}  />
                <button onClick={handleSave}>Save</button>
            </div>
        }
        </>

    )
}