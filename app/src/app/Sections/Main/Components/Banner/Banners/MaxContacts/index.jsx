import { useTabContext } from "@/app/Context/TabContext";
import useAccount from "@/app/Hook/useAccount";
import style from './style.module.css';

const MaxContacts = () => {

    const { changeTab } = useTabContext();

    const { account } = useAccount();

    const nextChargeDate = account?.subscribedAt;
    const day = new Date(nextChargeDate).getDate();
    const month = new Date(nextChargeDate).getMonth() + 1;
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextMonthFormatted = nextMonth.toString().padStart(2, '0');

    return (
        <div className={style.unpaidBanner}>
            <h2>ATTENTION</h2>
            <div>
                <p>Vous avez atteint le maximum de contacts de votre abonnement.</p>
                <p>Vous ne pouvez donc plus créer de nouveaux contacts jusqu'au prochain prélèvement qui aura lieu le {day}/{nextMonthFormatted}.</p>  
                <p>Pour recréditer votre compte, <span onClick={() => changeTab("Abonnement")}>modifiez dès à présent votre abonnement.</span></p> 
            </div>
        </div>
    )
};

export default MaxContacts;