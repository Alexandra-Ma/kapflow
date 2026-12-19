import { useEffect, useState } from "react";
import { useModal } from "../../Hook/useModal";
import CheckIcon_s from "../Icons/CheckIcon_s";
import CrossMark_s from "../Icons/CrossMark_s";
import style from './FlashMessage.module.css';

/**
 * initOption : {}
 * @param {boolean} isOpen (required) - triggers the open of the flash modal - default value : [false]
 * @param {function} close (required) - must reset the isOpenValue - default : [undefined]
 * @param {string} type (optionnal) - allowed values : info, [success, warning, danger] - default value : [info] 
 * @param {string} message (optionnal) - default value : [""]
 * @param {string} animation (optionnal) - allowed values : [fade-in-out, fade-in] - default value : [fade-in-out]
 * @returns 
 */
const FlashMessage = ({type="info", message="", animation="fade-in-out", isOpen=false, close=undefined}) => {

    const addFlash = useModal(null);

    /**
     *  default config settings
     */ 
    const allowedAnimations = ['fade-in-out', 'fade-in'];
    const allowedTypes = ['info', 'success', 'warning','danger'];


    /**
     * vars
     */
    const defaultSettings = {type:type, message:message, animation:animation}
    const [settings, setSettings] = useState({type:type, message:message, animation:animation})

    const typeMessage = {
        info: 'Info',
        success: 'Success',
        warning: 'Warning',
        // danger: 'Error'
    }

    useEffect(() => {
        if(!allowedAnimations.includes(animation)) throw new Error(`Animation ${animation} is not allowed. Allowed animations are ${allowedAnimations.join(', ')}`)
        if(!allowedTypes.includes(type)) throw new Error(`Type ${type} is not allowed. Allowed types are ${allowedTypes.join(', ')}`)
        if(!close) throw new Error(`close function is required and must reset the isOpen value`)
    }, [])

    useEffect(() => {
        isOpen  && addFlash.setIsOpen(true)    
    }, [isOpen])


    const handleClose = () => {
        addFlash.setIsOpen(false);
        close()
    }
    

    const endAnimation = () => {
        
        if (addFlash.open && settings.animation === 'fade-out') {
            setSettings({...settings, animation: defaultSettings.animation});
        }
        addFlash.setIsOpen(false);
        close()
    }

    return (
        <addFlash.Modal>
            <div className={`${style.addFlash} ${style[type]} ${style[animation]}`} onAnimationEnd={endAnimation}>
                { (type === "warning" || type === "danger" )&& <CrossMark_s clickable={false} color="var(--white)" hoverColor="var(--dangerColor)"/>}
                { type === "success" && <CheckIcon_s color="var(--white)" hoverColor="var(--successColor)" clickable={false} /> }
                { type === "info" && <div>Info</div>}
                <div className={style.textContainer}>
                    <h5>{typeMessage[type]}</h5> 
                    <p>{message}</p>
                    <button className={style.closeBtn} onClick={handleClose}>X</button>
                </div>
            </div>

        </addFlash.Modal>
    );

}

export default FlashMessage;