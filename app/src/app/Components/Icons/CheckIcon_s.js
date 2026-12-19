import { useState } from "react";
import IconContainer from "./IconContainer";

const CheckIcon_s = ({size=17, color="var(--darkGrey)", hoverColor="var(--white)", clickable=true, onClick}) => {

    const [colorStyle, setColorStyle] = useState(color)

    return (

        <IconContainer bgColor={hoverColor} hoverBgColor={colorStyle} onClick={onClick} enter={() => setColorStyle(hoverColor)} leave={() => setColorStyle(color)}  clickable={clickable}>
            <svg width={`${size}`} height={`${size}`} viewBox={`0 0 17 12`} fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16.6443 0.351508C17.1186 0.820184 17.1186 1.58132 16.6443 2.04999L6.93109 11.6485C6.45681 12.1172 5.68659 12.1172 5.21231 11.6485L0.355708 6.84924C-0.118569 6.38057 -0.118569 5.61943 0.355708 5.15076C0.829985 4.68208 1.60021 4.68208 2.07449 5.15076L6.0736 9.09889L14.9293 0.351508C15.4036 -0.117169 16.1738 -0.117169 16.6481 0.351508H16.6443Z" fill={colorStyle}/>
            </svg>
        </IconContainer>

    )
}

export default CheckIcon_s;