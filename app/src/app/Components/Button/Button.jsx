

import styles from '@/app/styles/globals.module.css';

/**
 * Variants : buttonSecondary, buttonDisabled
 * @param {*} param0 
 * @returns 
 */
const Button = ({ children, ...props }) => {

    // classNames to get in globals.module styles
    const btnClass = props.variant ? props.variant : "buttonDefault";

    props.className = `${props.className} ${styles[btnClass]}`
    return (
        <div>
            <button {...props}>{children}</button>
        </div>
    );
};

export default Button;