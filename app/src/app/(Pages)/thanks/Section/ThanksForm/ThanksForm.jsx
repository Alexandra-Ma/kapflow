import Logo from '@/app/Sections/Header/Components/Logo';
import smsGif from '@assets/gif/confirm-sms.gif';
import styles from './styles.module.css';

const ThanksForm = ({ resourceName, firstname }) => {

    return (

        <div className={styles.container}>
            <img src={smsGif.src} width="100px"/>
            <h4>Merci {firstname} 🥳</h4>
            <div className={styles.message}>
                <p> {resourceName} arrive par SMS !</p>
                <p>Dans quelques secondes sur votre numéro de téléphone.</p>
            </div>
            <a href="https://kapflow.fr" target="_blank" rel="noreferrer">
                <Logo size={50} />
                <p>Powered by Kapflow</p>
            </a>
        </div>
    );
};

export default ThanksForm;