import { useState } from "react";
import IconContainer from "./IconContainer";

const CrossMark_s = ({size=17, color="var(--darkGrey)", hoverColor="var(--white)", onClick, clickable=true}) => {

    const [colorStyle, setColorStyle] = useState(color)

    return (
        <IconContainer bgColor={hoverColor} hoverBgColor={colorStyle} onClick={onClick} enter={() => setColorStyle(hoverColor)} leave={() => setColorStyle(color)} clickable={clickable}>
            <svg width={`${size}px`} height={`${size}px`} viewBox={`0 0 18 17 `} fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16.8438 2.94986C17.4948 2.29002 17.4948 1.21844 16.8438 0.5586C16.1927 -0.101239 15.1354 -0.101239 14.4844 0.5586L9.00002 6.12236L3.51044 0.563879C2.8594 -0.0959605 1.8021 -0.0959605 1.15106 0.563879C0.50002 1.22372 0.50002 2.2953 1.15106 2.95514L6.64064 8.51362L1.15627 14.0774C0.505229 14.7372 0.505229 15.8088 1.15627 16.4686C1.80731 17.1285 2.8646 17.1285 3.51565 16.4686L9.00002 10.9049L14.4896 16.4634C15.1406 17.1232 16.1979 17.1232 16.849 16.4634C17.5 15.8035 17.5 14.7319 16.849 14.0721L11.3594 8.51362L16.8438 2.94986Z" fill={colorStyle}/>
            </svg>
        </IconContainer>
    )
}

export default CrossMark_s;