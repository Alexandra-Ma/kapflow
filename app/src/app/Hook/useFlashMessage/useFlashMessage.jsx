import { useState } from "react";
import { useModal } from "../useModal";
import style from './addFlash.module.css';

/**
 * initOption : {}
 * @param {*} initOption 
 * @returns 
 */
const useFlashMessage = (initOption={}) => {

    /**
     *  default config options
     */ 

    const allowedAnimations = ['fade-in-out', 'fade-in'];
    const allowedTypes = ['info', 'success', 'warning','danger'];

    const defaultOptions = {
        animation: (() =>  allowedAnimations.includes(initOption.animation) ? initOption.animation : allowedAnimations[0])(),
        type: (() => allowedTypes.includes(initOption.type) ? initOption.type : allowedTypes[0] )(),
    };
    /**
     *  end default config options
     */ 


    const [options, setOptions] = useState({
        type: defaultOptions.type,
        animation: defaultOptions.animation,
        message: ''
    });

    const addFlash = useModal(null);

    const show = ( newOptions ) => {
        const updatedOptions = { ...options, animation: defaultOptions.animation };

        const allowedTypes = ['info', 'success', 'warning','danger'];
        if (newOptions.type && allowedTypes.includes(newOptions.type)) updatedOptions.type = newOptions.type;
        if (newOptions.duration) updatedOptions.duration = newOptions.duration;
        if (newOptions.message) updatedOptions.message = newOptions.message;

        setOptions(updatedOptions);
        addFlash.setIsOpen(true);
    }

    const handleClose = () => {
        setOptions({...options, animation:'fade-out'});
    }
    

    const endAnimation = () => {
        if (addFlash.open && options.animation === 'fade-out') {
            setOptions({...options, animation: defaultOptions.animation});
        }
        addFlash.setIsOpen(false);
    }

    const AddFlash = () => {

      const leftMessage = {
        info: 'Information',
        success: 'Succès',
        warning: 'Attention',
        danger: 'Erreur'
      }

    return (
        <addFlash.Modal>

            <div 
              className={`${style.addFlash} ${style[options.type]} ${style[options.animation]}`} 
              onAnimationEnd={endAnimation}>
              
              <div className={style.left}>{leftMessage[options.type]}</div>
              <div className={style.right}>{options.message}</div>
              <button className={style.closeBtn} onClick={handleClose}>X</button>
            </div>


        </addFlash.Modal>
    );
  }
  return { AddFlash, show }
}

export default useFlashMessage;