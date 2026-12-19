import { useEffect, useState } from 'react'; /**
 *
 * @param {*} ref for handle the click outside the modal
 * @param {*} content
 * @returns
 */
export const useModal = (ref=null, preventHandleClichOutside=false) => {
    
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (preventHandleClichOutside) return;
        const handleClickOutside = (event) => {
          if (ref && ref?.current && !ref.current.contains(event.target)) setIsOpen(false);
        };
        document.addEventListener("mouseup", handleClickOutside);
    
        return () => {
          document.removeEventListener("mouseup", handleClickOutside);
        };
      }, [ref]);

    const toggle = () => setIsOpen(!isOpen);

    const Modal = ({children}) => (isOpen ? <>{children}</> : null);

    return { isOpen, Modal, toggle, setIsOpen };
};
