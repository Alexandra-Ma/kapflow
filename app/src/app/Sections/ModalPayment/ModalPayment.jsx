import BankCardForm from "@/app/Components/BankCardForm/BankCardForm";
import BankCardInfos from "@/app/Components/BankCardInfo/BankCardInfos";
import Button from "@/app/Components/Button/Button";
import Loader from "@/app/Components/Loader/Loader";
import { StorageContext } from "@/app/Context/StorageContext";
import { getSourceInfos } from "@/app/Services/stripeService";
import { useContext, useEffect, useState } from "react";
import styles from "./styles.module.css";

const ModalPayment = ({
  onClose,
  children,
  amount,
  onPay,
  onSuccessPayment,
}) => {
  const { account } = useContext(StorageContext);

  const [cardInfos, setCardInfos] = useState(null);
  const [error, setError] = useState("unknown");
  const [view, setView] = useState("loading");

  useEffect(() => {
    account.stripeCustomerId ? getCard() : setView("infos");
  }, []);

  const handleNewCardSubmitted = (result) => {
    if (result.res === "customer created") {
      getCard();
    }
  };

  const getCard = () => {
    setView("loading");

    getSourceInfos()
      .then((res) => {
        setCardInfos(res.card);
        setView("infos");
      })
      .catch((err) => {
        if (err.message === "source not found") setView("infos");
        else {
          setError(
            "une erreur est survenue durant le chargement de vos données de paiement, veuillez réessayer ultérieurement"
          );
          setView("paymentFailed");
        }
      });
  };

  const handlePayment = () => {
    setView("loading");

    onPay()
      .then(() => setView("paymentSuccess"))
      .catch((err) => {
        setView("paymentFailed");
        let message = "";
        message =
          err?.message === "already subscribed to this pak"
            ? "Vous êtes déjà abonné à cette offre"
            : "Une erreur est survenue durant le paiement, veuillez réessayer ultérieurement";
        message =
          err?.errCode === "KAPS_LIMIT_EXCEEDED"
            ? "Le nombre de kaps actuels dépasse le nombre de kaps autorisés par votre abonnement"
            : message;
        setError(message);
      });
  };

  const handleClose = () => view !== "loading" && onClose();

  const handleClickOnModalBackground = (e) => {
    if (e.target.id === "modalBg" && view !== "loading") {
      view === "paymentSuccess" && onSuccessPayment();
      onClose();
    }
  };

  const handleOnSuccessPayment = () => {
    onSuccessPayment();
    handleClose();
  };

  return (
    <div
      className={styles.modalContainer}
      onClick={handleClickOnModalBackground}
      id="modalBg"
    >
      <button onClick={handleClose} className={styles.closeModal}>
        X
      </button>
      <div className={styles.modalPayment}>
        {view === "loading" && (
          <MessageView header="Chargement en cours">
            <div className={styles.loader}>
              <Loader />
            </div>
          </MessageView>
        )}
        {view === "paymentSuccess" && (
          <MessageView
            header="Paiement effectué avec succès"
            action={handleOnSuccessPayment}
          >
            Vous allez recevoir un email de confirmation avec votre facture pdf
          </MessageView>
        )}
        {view === "paymentFailed" && (
          <MessageView header="Paiement échoué" action={onClose}>
            {error}
          </MessageView>
        )}
        {view === "infos" && (
          <div className={styles.paymentInfos}>
            <div className={styles.details}>{children}</div>
            {cardInfos ? (
              <div className={styles.billingInfos}>
                <h4>Vos informations de facturation : </h4>
                <div className={styles.billingInfosLines}>
                  <div className={styles.billingLine}>
                    <div className={styles.billingColLeft}>Adresse:</div>
                    <div className={styles.billingColRight}>
                      {account.address} {account.zip} {account.city}{" "}
                      {account.country}
                    </div>
                  </div>
                  {
                    account?.vatNumber?.trim()?.length > 0 && (
                      <div className={styles.billingLine}>
                        <div className={styles.billingColLeft}>Numéro de TVA :</div>
                        <div className={styles.billingColRight}>
                          {account.vatNumber}
                        </div>
                      </div>
                    )
                  }
                  <div className={styles.billingLine}>
                    <div className={styles.billingColLeft}>Téléphone :</div>
                    <div className={styles.billingColRight}>
                      {account.phone}
                    </div>
                  </div>
                </div>
                <div className={styles.card}>
                  <BankCardInfos cardInfos={cardInfos} />
                </div>
                <Button
                  onClick={handlePayment}
                  className={styles.subscribeBtnComponent}
                >
                  Valider le paiement
                </Button>
              </div>
            ) : (
              <BankCardForm onSubmitSuccess={handleNewCardSubmitted} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ModalPayment;

const MessageView = ({ header, children, action = null }) => {
  return (
    <div className={styles.messageView}>
      <div className={styles.header}>
        <h3>{header}</h3>
      </div>

      <div className={styles.body}>{children}</div>
      {action && (
        <div className={styles.footer}>
          <Button
            onClick={() => action()}
            className={styles.subscribeBtnComponent}
          >
            Quitter
          </Button>
        </div>
      )}
    </div>
  );
};
