import { useTabContext } from "@/app/Context/TabContext";
import style from './style.module.css';

const UnpaidInvoiceBanner = () => {

    const { changeTab } = useTabContext();

    return (
        <div className={style.unpaidBanner}>
            <h2>ATTENTION</h2>
            <div>
                <p>Votre compte est suspendu suite à un échec de paiement.</p>
                <p>Vos Kaps ne sont plus accessibles et vous ne pouvez donc plus créer de nouveaux contacts.</p>  
                <p>Pour réactiver vos fonctionnalités, <span onClick={() => changeTab("Parametre")}>rendez-vous dans vos paramètres et régularisez la facture impayée.</span></p> 
            </div>
        </div>
    )
};

export default UnpaidInvoiceBanner;