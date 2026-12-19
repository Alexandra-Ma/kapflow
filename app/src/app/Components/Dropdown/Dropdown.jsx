import DropdownController from "@/app/Hook/DropdownController";
import arrow from "@assets/icons/arrow.svg";
import { useState } from "react";
import style from "./dropdown.module.css";
const Dropdown = ({triggerText, label, children, onSelect, tag=null}) => {

	const [isOpen, setOpen] = useState(false)

    const triggerDiv = <div className={style.trigger}>
        {triggerText}
		<img src={arrow.src} alt="" className={isOpen ? style.arrowUp : ""} />
    </div>

	const test = status => setOpen(status)

    return (
		<div className={style.dropdown}>
			{ tag && <span className={style.tag}>{tag}</span> }
			{ label && <label>{label}</label> }
			
			<DropdownController trigger={triggerDiv} label={label} onSelect={onSelect} openStatus={test}>
				<div className={style.children}>
					{children}
				</div>
			</DropdownController>
		</div>
    )
}

export default Dropdown;