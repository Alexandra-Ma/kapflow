import Button from '@/app/Components/Button/Button';
import ArrowIcon from '@/app/Components/Icons/ArrowIcon';
import DropdownController from '@/app/Hook/DropdownController';
import usePrice from '@/app/Hook/usePrice';
import { useState } from 'react';
import styles from './styles.module.css';

const SubCard = ({ sub, tag = "", onChangePlan, pakStatus, onReactive, currentPak, isCurrentSub = false }) => {

    const { formatPrice } = usePrice()

    const variations = sub?.variations || []
    const initVariationSelected = variations.length > 0 ? variations.find(v => v._id == currentPak.variation._id ) ? variations.find(v => v._id == currentPak.variation._id ) : variations[0] : null
    const initVariationPrice = initVariationSelected ? formatPrice(initVariationSelected.price) : 0
    // required fields
    const name = sub?.name || "Nom";
    const description = sub?.description || "";
    const price = getMinPrice(sub);
    const kapNumber = getNumberOfKaps(sub);
    
    // optionnal features
    const isCustomSmsSender = sub?.features?.find(f => (f.feature.name === "sms_sendername" && f.isActive) ) ;
    const isWebhook         = sub?.features?.find(f => (f.feature.name === "webhook" && f.isActive) ) ;
    const isFacebook        = sub?.features?.find(f => (f.feature.name === "facebook_forms" && f.isActive) ) ;
    const isQueryParams     = sub?.features?.find(f => (f.feature.name === "query_parameters" && f.isActive) ) ;
    
    const isSupport = sub?.isSupport || (sub?.price && sub?.price > 0 );
    const isNewFunctionality = sub?.isNewFunctionality || sub?.price && sub?.price > 0 ;

    const [variationSelected, setVariationSelected] = useState(initVariationSelected)
    const [isArrowUp, setIsArrowUp] = useState(false)
    const [displayPrice, setDisplayPrice] = useState(initVariationPrice)

    const changeplan = () => {
        const newSub = {...sub, variation: variationSelected}
        onChangePlan(newSub)
    }

    function getMinPrice (pak)  {
        const variations = pak?.variations || []
        const prices = variations.map(v => v.price)
        const min = Math.min(...prices) || 0
        return formatPrice(min) || 0
    }

    function getNumberOfKaps (pak) {
        const variations = pak?.variations || []
        const kaps = variations.map(v => v.maxKaps)
        const max = Math.max(...kaps) || 0
        const min = Math.min(...kaps) || 0
        return max === min ? max : `${min} à ${max}`
    }

    const ActionButton = () => {
        // if sub === current sub
        if(isCurrentSub && variationSelected._id === currentPak.variation._id) {
            if(pakStatus === "active") return <div className={styles.fakeBtn}>Actuel</div>
            else return <Button onClick={onReactive}>Réactiver le compte</Button>   
        }
        else {
            // if sub is cheaper than current sub
            if(variationSelected.price < currentPak.variation.price) {
                if(pakStatus === "active" || pakStatus === "paused") return <div className={styles.fakeBtn}>Vous avez un abonnement payant en cours</div>
                else return <Button onClick={changeplan}>Choisir ce plan</Button>
            }
            else return <Button onClick={changeplan}>Choisir ce plan</Button>
        }
    }

    const handleSelect = v => {
        setVariationSelected(v)
        const price = formatPrice(v.price)
        setDisplayPrice(price)
        console.log(v)
    }

    const isOnlyOneVariation = sub?.variations?.length === 1

    return (
        <>
        {
            sub ?
            <div className={styles.containerCards}>
            <div className={styles.containerHeaderCards}>
                <div className={styles.header}>
                    <h4>{name}</h4>
                    {tag && <span>{tag}</span>}
                    <p>{description}</p>
                </div>
                <div className={styles.subscription}>
                    {!isOnlyOneVariation && <span className={styles.small}>à partir de</span>}
                    <span className={styles.price}> {displayPrice}</span>
                    <span className={styles.small}>/ mois (TTC)</span>
                </div>
                                
            </div>
            <div className={styles.listingCards}>
                <ul>
                    <li>{kapNumber} création(s) de kap</li>
                    <li className={styles.dropdown}>
                        {
                            isOnlyOneVariation ? 
                            <p className={styles.fakeTrigger}>{sub.name} - {variationSelected.maxKaps} Kaps / {variationSelected.maxContacts} Contacts - {formatPrice(variationSelected.price)} {variationSelected._id === currentPak.variation._id ? "(actuel)" : ""}</p> :
                            <DropdownController 
                                openStatus={setIsArrowUp}
                                trigger={
                                    <div className={styles.trigger}>
                                        <p>{variationSelected ? `${sub.name} - ${variationSelected.maxKaps} Kaps / ${variationSelected.maxContacts} Contacts - ${formatPrice(variationSelected.price)} ${variationSelected._id === currentPak.variation._id ? "(actuel)" : ""}` : ""}</p>
                                        <span className={`${styles.arrow} ${isArrowUp ? styles.arrowUp : styles.arrowDown}`}>
                                            <ArrowIcon hoverColor="var(--darkGrey)"/>
                                        </span>
                                    </div>}
                                onSelect={handleSelect}
                            >
                                <div className={styles.options}>
                                {
                                    variations.length > 0 &&
                                    variations.map((v, key) => <div option={v} key={key}>
                                        {sub.name} - {v.maxKaps} Kaps / {v.maxContacts} Contacts - {formatPrice(v.price)} {v._id === currentPak.variation._id ? "(actuel)" : ""}
                                        </div>)
                                }
                                </div>
                            </DropdownController>
                        }
                        
                        <div>
                            
                        </div>
                    </li>
                    <li>Dashboard de gestion</li>
                    <li className={!isCustomSmsSender ? styles.optionNone : ""}>Customisation de l'expediteur SMS</li>
                    <li className={!isFacebook ? styles.optionNone : ""}>Connexion de vos facebook forms</li>
                    <li className={!isWebhook ? styles.optionNone : ""}>Intégration Zapier et Make</li>
                    <li className={!isQueryParams ? styles.optionNone : ""}>Intégration de variables</li>
                    <li className={!isSupport ? styles.optionNone : ""}>Support 7/7</li>
                    <li className={!isNewFunctionality ? styles.optionNone : ""}> Nouvelles fonctionnalités en avance</li>
                </ul>
            </div>
            <div className={styles.btn}>
                {

                }
                <ActionButton />
            </div>
        </div>
        :
        <div> error </div>
        }
        </>
    );
};

export default SubCard;
