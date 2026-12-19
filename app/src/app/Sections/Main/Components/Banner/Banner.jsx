import useAccount from '@/app/Hook/useAccount';
import LaunchOffer from './Banners/LaunchOffer/LaunchOffer';
import MaxContacts from './Banners/MaxContacts';
import UnpaidInvoiceBanner from './Banners/UnpaidInvoiceBanner';
import style from './style.module.css';

const Banner = ({name="launchOffer"}) => {

  const { isUnpaidInvoices, isMaxContactReached, account } = useAccount();

  const banners = {
    launchOffer: {
      component:<LaunchOffer/>, 
      theme:"info"
    },
    unapidInvoice: {
      component:<UnpaidInvoiceBanner/>, 
      theme:"danger"
    },
    maxContactsReached: {
      component:<MaxContacts/>, 
      theme:"warning"
    }
  }

  const maxContacts = isMaxContactReached && account?.pakStatus === "active"

  const bannerObject = isUnpaidInvoices ? banners.unapidInvoice : maxContacts ? banners.maxContactsReached : banners[name] || null
  const banner = bannerObject ? bannerObject.component : null
  const bannerStyle = bannerObject ? `${style.banners} ${style[bannerObject.theme]}` : ''

  return (
    <>
    {
      banner && 
      <div className={bannerStyle}>
        {banner}
      </div>
    }
    </>

  )

}
export default Banner;