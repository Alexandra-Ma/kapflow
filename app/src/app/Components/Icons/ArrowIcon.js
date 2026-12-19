import { useState } from "react";

const ArrowIcon = ({size=17, color="var(--darkGrey)", hoverColor="var(--white)", clickable=true, onClick}) => {

    const [colorStyle, setColorStyle] = useState(color)
    const cursorStyle = clickable ? "pointer" : "default";

    return (
        <svg width={`${size}px`} height={`${size}px`} viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" style={{"cursor":cursorStyle}} 
            onMouseEnter={() => clickable && setColorStyle(hoverColor)} 
            onMouseLeave={() => clickable && setColorStyle(color)} 
            onClick={onClick}
        >
            <path d="M1.5 3.75L6 8.25L10.5 3.75" stroke={colorStyle} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>

    )
}

export default ArrowIcon;