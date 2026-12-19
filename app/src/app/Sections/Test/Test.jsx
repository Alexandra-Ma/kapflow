import { getPak } from "@/app/Services/pakService"
import { useEffect, uuseEffect } from "react"
import ModalPayment from "../ModalPayment/ModalPayment"
import styles from './styles.module.css'

const Test = () => {
    useEffect(() => {
        getPak('6582e4f650e515172a9edef5')
        .then(res => {
            console.log(res)    		
        })
        .catch(err => console.error(err))
    },[])

    const test = (pak) => {
      return ( 
        <div>
            <div className={styles.modal}>
                
                <button onClick={() => pageModal.toggle()}>X</button>
                <div className={styles.modalContent}>
                    <ModalPayment pak={pak}/>
                </div>
                
            </div>
        </div>
        )
    }

    const handleButton = e => {
      e.preventDefault()
    }

    return (
        <>
			<div className={styles.modalContainer}>
				<button onClick={handleButton}>change</button>
			</div>
        </>

    );
    }

export default Test;