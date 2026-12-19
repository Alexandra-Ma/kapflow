import style from './style.module.css';

const LaunchOffer = () => {
  
  return (
    <div className={style.banner}>
      <div className={style.rocketIcons}>
          <img src='/assets/icons/rocket-solid.svg'/>
      </div>
      <div className={style.textContainer}>
          <h5>Offre de lancement</h5>
          <p>Profitez de -30% de réduction à vie avec le code "<span>BETA30</span>" valable uniquement pour les 50 premiers utilisateurs en BETA</p>
      </div>
    </div>
  )
}

export default LaunchOffer;