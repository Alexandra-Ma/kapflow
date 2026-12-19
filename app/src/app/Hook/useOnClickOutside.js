import { useEffect } from "react";

const useOnclickOutside = (ref, handler) => {

    const handleClickOutside = (event) => {
        event.stopPropagation()

        // check if the element clicked is supposed to prevent the useOnclikOutside action by checking the presence of the data attribute
        const {dataset} = event.target;
        let preventClick = false;
        if(dataset.preventClickOutside) preventClick = true

        if (ref.current && !ref.current.contains(event.target) && preventClick === false)  handler(event);    
    };


    useEffect(() => {
        document.addEventListener("mousedown", handleClickOutside);
        return () =>  document.removeEventListener("mousedown", handleClickOutside); 
    }, [ref, handler]);


}

export default useOnclickOutside;