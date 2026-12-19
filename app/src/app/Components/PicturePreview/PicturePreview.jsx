
const PicturePreview = ({ file, style }) => {
    const isFile = (file instanceof File)

    const styles = {
        color: "#b5b5c3",
        fontWeight: 400,
        fontSize: "14px"
    }
    return (
        <>
            <img className={style} src={isFile
                ? URL.createObjectURL(file)
                : file}>
            </img>
            {
                isFile &&
                <div className={styles.inputInfo}>
                    <p>{convertToMo(file.size)} Mo</p>
                </div>

            }
        </>
    )
}
const convertToMo = (size) => {
    return (size / (1024 * 1024)).toFixed(2)
}

export default PicturePreview;