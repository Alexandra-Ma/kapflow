import React, { useRef, useState } from 'react';
import useOnclickOutside from './useOnClickOutside';


/**
 * 
 * @param {props} param0 
 * "trigger" : html element that triggers the dropdown
 * "onSelect" callback when the user clicks on one child with option props
 * "openStatus" function that lift the bool open status
 * @returns 
 */
const DropdownController = ({ trigger, children, onSelect, openStatus=() => {}}) => {

    const [isOpen, setIsOpen] = useState(false);
    const componentRef = useRef()
    
    useOnclickOutside(componentRef, () => {
        setIsOpen(false)
        openStatus(false)
    })

    const handleOptionClick = (option) => {
        onSelect(option); // call the callback with the option selected
        setIsOpen(false);
        openStatus(false)
    };

    const toggleDropdown = () => {
        setIsOpen(!isOpen)
        openStatus(!isOpen)
    }

    const renderChildren = (children) => {
        return React.Children.map(children, (child) => {
            if (React.isValidElement(child)) {
                if (child.props.option) {
                    // if the child is an HTML element with a prop "option"
                    return React.cloneElement(child, {
                        onClick: () => handleOptionClick(child.props.option),
                    });
                } else if (React.Children.count(child.props.children) > 0) {
                    // if the child have children, go down one level recursively
                    return React.cloneElement(child, {
                        children: renderChildren(child.props.children),
                    });
                }
            }
            return child;
        });
    };

    return (
        <div ref={componentRef} style={{position:"relative"}}>
            <div onClick={toggleDropdown}>{trigger}</div>
            {isOpen && <div>{renderChildren(children)}</div>}
        </div>
    );
};

export default DropdownController;