const useDate = () => {


  function formatDateFromTimestamp(timestamp) {
    const date = new Date(timestamp);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  const getDateStringFromISO = isoStringDate => {
        
    const formattedDate = new Date(isoStringDate);
    const day = formattedDate.getUTCDate();
    const month = formattedDate.getUTCMonth() + 1; // Mois commence à 0, donc ajoutez 1
    const year = formattedDate.getUTCFullYear();

    return `${day < 10 ? '0' : ''}${day}/${month < 10 ? '0' : ''}${month}/${year}`;
}

  return {
    formatDateFromTimestamp,
    getDateStringFromISO
  };
}


export default useDate;