import Button from "@/app/Components/Button/Button";
import { StorageContext } from "@/app/Context/StorageContext";
import usePageModal from "@/app/Hook/PageModal/PageModal";
import useDate from "@/app/Hook/useDate";
import usePrice from "@/app/Hook/usePrice";
import StatusTag from "@/app/Sections/Main/Components/StatusTag/StatusTag";
import Table from "@/app/Sections/Main/Components/Table/Table";
import { payInvoice } from "@/app/Services/stripeService";
import { useContext, useState } from "react";
import styles from "./styles.module.css";

const InvoicesList = () => {
  
  const { account, sendGetAccount } = useContext(StorageContext);
  const { formatPrice } = usePrice();
  const { formatDateFromTimestamp } = useDate();
  const [modalSettings, setModalSettings] = useState({});
  const [invoiceId, setInvoiceId] = useState(null);

  const modalPage = usePageModal(); // for regul invoice action

  const tableData = {
    DATE: "createdAt",
    DESCRIPTION: "type",
    MONTANT: "amount",
    STATUT: "status",
    "ACTION(S)": "actions",
  };

  // Action buttons functions
  const downloadInvoice = (invoice) => {
    window.open(invoice.invoiceUrl, "_blank");
  };

  const openPayModal = (e) => {
    setModalSettings({
      title: "Régularisation",
      message:
        "Régulariser cette facture et les fonctionnalités de votre compte ? (pensez à vérifier que votre carte bancaire est valide, ou modifiez la avant de régulariser)",
      view: "main",
      confirmBtnContent: "Oui",
    })
    const currentInvoiceId = e.currentTarget.id;
    setInvoiceId(currentInvoiceId);
    modalPage.toggle();
  };

  const pay = () => {
    setModalSettings({ ...modalSettings, view: "loading" });
    payInvoice(invoiceId)
      .then((res) => {
        setModalSettings({
          ...modalSettings,
          view: "success",
          message:
            "Votre facture a bien été régularisée, les fonctionnalités de votre compte sont de nouveau disponibles.",
        });
        sendGetAccount();
      })
      .catch((err) => {
        setModalSettings({
          ...modalSettings,
          view: "fail",
          message:
            "Une erreur est survenue durant la régularisation de votre facture, veuillez mettre à jour votre moyen de paiement ou réessayer ultérieurement.",
        });
        console.error(err);
      });
  };

  // format data for table
  const invoices =
    account?.invoices
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((invoice) => {
        const tagStatusText = invoice.status === "paid" ? "payée" : "non payée";
        const tagStatusTheme = invoice.status === "paid" ? "success" : "danger";
        return {
          ...invoice,
          amount: formatPrice(invoice.amount, false),
          status: <StatusTag text={tagStatusText} theme={tagStatusTheme} />,
          actions: (
            <ActionsBtns
              invoice={invoice}
              payAction={openPayModal}
              downloadAction={downloadInvoice}
            />
          ),
          createdAt: formatDateFromTimestamp(invoice.createdAt),
        };
      }) || [];

  return (
    <div className={styles.factureGenerate}>
      <modalPage.modal
        onConfirm={pay}
        view={modalSettings.view}
        title={modalSettings.title}
        message={modalSettings.message}
        confirmBtnContent={modalSettings.confirmBtnContent}
      />
      <div className={styles.titleContent}>
        <h5>Factures</h5>
      </div>
      <Table tableData={tableData} items={invoices}></Table>
    </div>
  );
};

export default InvoicesList;

const ActionsBtns = ({ invoice, payAction, downloadAction }) => {
  return (
    <div className={styles.actionBtns}>
      <Button variant="buttonSecondary" id={invoice.invoiceId} onClick={() => downloadAction(invoice)}>
        Télécharger
      </Button>
      {invoice.status === "unpaid" && (
        <Button id={invoice.invoiceId} onClick={payAction}>
          Régulariser
        </Button>
      )}
    </div>
  );
};


