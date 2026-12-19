import style from './style.module.css';

const Page403 = () => {

    return <div className={style.error}>
        <div className={style.container}>
            <p>403</p>
            <p>Cette page n'est pas disponible, merci de réessayer ultérieurement</p>
        </div>
    </div>
}

export default Page403;
