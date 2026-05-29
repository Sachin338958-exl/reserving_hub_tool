import { useEffect } from 'react';
import { AutoComplete } from "primereact/autocomplete";
import React, { useState } from "react";
import { OverlayPanel } from "primereact/overlaypanel";
import "./FloatingAutoMenu.scss";

const FloatingAutoMenu = ({
  overlayRef,
  setSelectedOptions,
  activeIndex,
  dropdownOptions = [] }) => {

  const [value, setValue] = useState(null);
  const [items, setItems] = useState(dropdownOptions);

  useEffect(() => {
    setItems(dropdownOptions);
    setValue(null);
  }, [dropdownOptions]);

  const closeOverlay = () => {
    overlayRef?.current?.hide();
  };

  // ✅ DROPDOWN
  const handleDropdownChange = (e) => {
    setValue(e.value);

    setSelectedOptions((prev) => ({
      ...prev,
      dropdown: e.value?.value || null,
    }));

    closeOverlay();
  };

  const search = (event) => {
    const query = event.query.toLowerCase();
    const filtered = dropdownOptions.filter((option) =>
      option.label.toLowerCase().includes(query),
    );
    setItems(filtered);
  };



  return (
    <div className="FloatingAutoMenu-component">
      {/* <OverlayPanel
        ref={overlayRef}
        className="floating-menu-overlay"
        dismissable // ✅ click outside closes
      > */}
        {/* Dropdown Section */}
        {dropdownOptions.length > 0 && (
          <div
            className="floating-menu-dropdown-section"
            onClick={(e) => e.stopPropagation()}
          >
            {/* <div className="floating-menu-title">Select Triangle Types</div> */}

            <AutoComplete
              placeholder='Select Triangle Types'
              value={value}
              suggestions={items}
              completeMethod={search}
              onChange={handleDropdownChange}
              field="label"
              dropdown
            />
          </div>
        )}
      {/* </OverlayPanel> */}

    </div>
  )
}


export default FloatingAutoMenu;
