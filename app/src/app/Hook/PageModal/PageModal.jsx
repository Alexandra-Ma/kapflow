import Button from "@/app/Components/Button/Button"
import ModalCheckIcon from "@/app/Components/Icons/ModalCheckIcon"
import ModalInfoIcon from "@/app/Components/Icons/ModalInfoIcon"
import ModalXMarkIcon from "@/app/Components/Icons/ModalXMarkIcon"
import { useModal } from "@/app/Hook/useModal"
import styles from './styles.module.css'

/**
 * steps: main, success, fail, loading
 * 
 * @param {*} param0 
 * @returns 
 */
const PageModal = () => {

    const modalPage = useModal()

    const toggle = () => modalPage.toggle()


    const cancelOnBgClick = e => {
        if (e.target.id === 'modalBg') toggle()
    }


    const modal = ({ title, onConfirm, message, view, confirmBtnContent = "Oui", item = {} }) => {

        const handleConfirm = () => {
            onConfirm(item)
        }

        return <modalPage.Modal>
            <div className={styles.modal} id='modalBg' onClick={cancelOnBgClick}>
                <div className={styles.modalContent}>

                    <div className={styles.icon}>
                        {view === "main" && <ModalInfoIcon />}
                        {view === "success" && <ModalCheckIcon />}
                        {view === "fail" && <ModalXMarkIcon />}
                    </div>

                    <div className={styles.title}>
                        {view === "main" && <h3>{title}</h3>}
                        {view === "success" && <h3>Succès</h3>}
                        {view === "fail" && <h3>Erreur</h3>}
                        {view === "loading" && <h3>Chargement</h3>}
                    </div>

                    <div className={styles.modalBody}>
                        {view === "loading" && <div className={styles.loader}></div>}
                        {view !== "loading" && message}
                    </div>

                    <div className={styles.modalFooter}>
                        {(view === 'success' || view === 'fail') && <Button variant="buttonSecondary" onClick={toggle}>Quitter</Button>}
                        {view === 'main' &&
                            <div className={styles.btnsContainer}>
                                <Button variant="buttonSecondary" onClick={toggle}>Non</Button>
                                <Button onClick={handleConfirm}>{confirmBtnContent}</Button>
                            </div>
                        }

                    </div>
                </div>
            </div>
        </modalPage.Modal>
    }

    return { modal, toggle }
}
export default PageModal;