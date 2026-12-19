import { useState } from "react";
import IconContainer from "./IconContainer";

const CopyIcon = ({color="#7E8299", hoverColor="#7E8299", size=21,  onClick,  clickable=true}) => {

    const [colorStyle, setColorStyle] = useState(color)

    return (
        <IconContainer bgColor={hoverColor} hoverBgColor={colorStyle} onClick={onClick} enter={() => setColorStyle(hoverColor)} leave={() => setColorStyle(color)}  clickable={clickable}>
            <svg width={`${size}`} height={`${size}`} viewBox={`0 0 21 21`} fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_6_1641)">
                    <path 
                        d="M11.5 18H2.75V9.25H5.25V6.75H2.75C1.37109 6.75 0.25 7.87109 0.25 9.25V18C0.25 19.3789 1.37109 20.5 2.75 20.5H11.5C12.8789 20.5 14 19.3789 14 18V15.5H11.5V18ZM9 14.25H17.75C19.1289 14.25 20.25 13.1289 20.25 11.75V3C20.25 1.62109 19.1289 0.5 17.75 0.5H9C7.62109 0.5 6.5 1.62109 6.5 3V11.75C6.5 13.1289 7.62109 14.25 9 14.25Z" 
                        fill={colorStyle}
                    />
                </g>
                <defs>
                    <clipPath id="clip0_6_1641">
                        <rect width="20" height="20" fill="white" transform="translate(0.25 0.5)"/>
                    </clipPath>
                </defs>
            </svg>
        </IconContainer>

    )
}
export default CopyIcon;