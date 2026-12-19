import { useContext, useEffect, useState } from "react";
import ModalCheckIcon from "../Components/Icons/ModalCheckIcon";
import ModalXMarkIcon from "../Components/Icons/ModalXMarkIcon";
import { StorageContext } from "../Context/StorageContext";
const { default: useDate } = require("./useDate");

const useAccount = () => {

  const { account, kaps, contacts } = useContext(StorageContext);

  const { getDateStringFromISO } = useDate();
  const [contactsFormatted, setContactsFormatted] = useState([]);

  useEffect(() => {
    contacts && formatContacts()
  }, [kaps])


  const isPakActive = account ? account?.pakStatus : false;

  const pakFeatures = account ? account.pak?.features : [];

  // get contacts formattted with kap name and date 
  const formatContacts = () => {
    const formattedContacts = contacts ? 
    contacts.map(contact => {
      const formattedDate = getDateStringFromISO(contact.createdAt);
      return {
        ...contact,
        fullname: `${contact?.firstname || ""} ${contact?.lastname || ""}`,
        createdAt: formattedDate,
        resourcesViews: contact?.kap?.name ? (contact?.resourcesViews && contact.resourcesViews > 0) ? <ModalCheckIcon size={20} /> : <ModalXMarkIcon size={20} /> : "",
        kapName: contact?.kap?.name || <div style={{ color: "lightgrey", fontStyle: "italic" }}>Kap supprimé</div>
      }
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    : []
    setContactsFormatted(formattedContacts)
  }

  const isMaxContactReached = account && account.monthContactCount >= account.pak?.variation?.maxContacts;

  const isUnpaidInvoices = account && account.invoices.filter(invoice => invoice.status === "unpaid").length > 0;

  return { isPakActive, contactsFormatted, kaps, pakFeatures, account, isUnpaidInvoices, isMaxContactReached }
}

export default useAccount;
