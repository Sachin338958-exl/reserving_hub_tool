import { Menu } from 'primereact/menu';
import { Button } from 'primereact/button';
import { useRef } from 'react';

export default function GenericOptions({
    options = [],
    icon = 'pi pi-ellipsis-v',
    tooltip = 'Options',
    className = ''
}) {
    const menuRef = useRef(null);

    return (
        <>
            <Menu model={options} popup ref={menuRef} />

            <Button
                icon={icon}
                className={`p-button-text p-button-rounded ${className}`}
                onClick={(e) => menuRef.current.toggle(e)}
                tooltip={tooltip}
            />
        </>
    );
}