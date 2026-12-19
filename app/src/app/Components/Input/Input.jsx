

import styles from './styles.module.css';

const Input = (props) => {

    return (
        <div className={styles.input}>
            <input {...props} />
        </div>
    );
};

export default Input;