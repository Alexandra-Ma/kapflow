import { useState } from "react";

const IconContainer = ({children, bgColor, clickable=true, hoverBgColor="transparent", enter,leave, onClick}) => {

    const [containerBg, setContainerBg] = useState(bgColor)

    const onMouseEnter = () => {
        if(!clickable) return
        setContainerBg(hoverBgColor)
        enter()
    }

    const onMouseLeave = () => {
        if(!clickable) return
        setContainerBg(bgColor)
        leave()
    }

    const style={
        "backgroundColor": containerBg,
        "padding": "10px",
        "borderRadius": "50%",
        "display":"flex",
        "justifyContent":"center",
        "alignItems":"center",
    }
    if(clickable) style.cursor = "pointer"

    return <div onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} onClick={onClick} style={style} >
        {children}
    </div>
}

export default IconContainer;
