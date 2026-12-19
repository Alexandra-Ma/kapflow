import logo from '@assets/img/kapflow-sticker-blue.png';
import logoBeta from '@assets/img/kapflow_beta_logo.png';
import styles from './styles.module.css';

const Logo = ({size=100, beta=false}) => {

    const imgSrc = beta ? logoBeta.src : logo.src;
    
    return (
        <div className={styles.logo}>
            <img height={size} src={imgSrc}/>
        </div>
    );
};

export default Logo;