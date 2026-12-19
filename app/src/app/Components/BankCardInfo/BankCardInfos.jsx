import americanExpress from '@assets/img/bankCards/americanexpress.png';
import defaultCard from '@assets/img/bankCards/defaultCard.png';
import masterCard from '@assets/img/bankCards/mastercard.png';
import visa from '@assets/img/bankCards/visa.png';
import styles from './styles.module.css';


const BankCardInfos = ({cardInfos}) => {


    const brand = cardInfos?.brand || '';
    const owner = cardInfos?.owner || '';
    const expMonth = cardInfos?.exp_month || '';
    const expYear = cardInfos?.exp_year || '';
    const last4 = cardInfos?.last4 || '';

    const formattedBrand = brand.toLowerCase().trim().replace(/\s/g, '').replace('-', '').replace(' ', ''); 
    let url = null;

    switch(formattedBrand) {
        case 'visa':
            url = visa.src;
            break;
        case 'mastercard':
            url = masterCard.src;
            break;
        case 'americanexpress':
            url = americanExpress.src;
            break;
        default:
            url = defaultCard.src;
    }

    return (
        <div className={styles.BankCardInfos}>
            <div className={styles.ownerName}>Titulaire de la carte : {owner}</div>
            <div className={styles.card}>
                <div className={styles.cardLogo}>
                    <img src={url}/>
                </div>
                <div className={styles.cardInfos}>
                    <div className={styles.cardNumber}>{brand} **** {last4}</div>
                    <div className={styles.cardExpDate}>Expire le {expMonth}/{expYear}</div>
                </div>
            </div>
        </div>
    )
}

export default BankCardInfos;