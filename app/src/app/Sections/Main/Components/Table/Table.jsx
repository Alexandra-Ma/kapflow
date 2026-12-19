import styles from './styles.module.css';

const Table = ({ tableData, items, children, getItem = () => {} }) => {

    const dataObjectKeys = Object.keys(tableData);

    return (
            <div className={styles.table}>
                {
                    items && (
                    <>
                        <div className={`${styles.row} ${styles.headerList}`}>
                            {
                                dataObjectKeys.map((colName, key) => <div className={styles.col} key={key}>{colName}</div>)
                            }
                        </div>
                        {
                            items.map((item, itemKey) => {
                                return (
                                    <div className={styles.row} key={itemKey} onClick={() => getItem(item)}>
                                        {
                                            dataObjectKeys.map((colname, key) =>  <div className={styles.col} key={key}>{item[tableData[colname]]}</div>)
                                        }
                                        { children }
                                    </div>
                                )
                            })
                        }
                    </>
                    )
                }
            </div>
    );
}

export default Table;