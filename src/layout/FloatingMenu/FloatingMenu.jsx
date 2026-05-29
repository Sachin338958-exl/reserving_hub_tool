import { OverlayPanel } from "primereact/overlaypanel";
import { Checkbox } from "primereact/checkbox";
import { AutoComplete } from "primereact/autocomplete";
import React, { useState, useEffect } from "react";
import "./FloatingMenu.scss";

const FloatingMenu = ({
  overlayRef,
  selectedOptions,
  setSelectedOptions,
  activeIndex,
  dropdownOptions = [],
}) => {
  const triangleOptions = [
    { label: "Incremental", value: "incremental" },
    { label: "Cumulative", value: "cumulative" },
  ];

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

  // ✅ CHECKBOX
  const onCheckboxChange = (e) => {
    const { value, checked } = e;

    setSelectedOptions((prev) => {
      let updatedCheckbox = [...prev.checkbox];

      if (checked) {
        updatedCheckbox.push(value);
      } else {
        updatedCheckbox = updatedCheckbox.filter((v) => v !== value);
      }

      return {
        ...prev,
        checkbox: updatedCheckbox,
      };
    });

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
    <div className="floating-menu">
      <OverlayPanel
        ref={overlayRef}
        className="floating-menu-overlay"
        dismissable // ✅ click outside closes
      >
        <div className="floating-menu-wrapper">
          {/* Dropdown Section */}
          {dropdownOptions.length > 0 && (
            <div
              className="floating-menu-dropdown-section"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="floating-menu-title">Select Triangle Types</div>

              <AutoComplete
                value={value}
                suggestions={items}
                completeMethod={search}
                onChange={handleDropdownChange}
                field="label"
                dropdown
              />
            </div>
          )}

          {dropdownOptions.length > 0 && (
            <>
              {/* Divider */}
              <div className="floating-menu-divider"></div>
            </>
          )}

          {/* Checkbox Section */}
          <div className="floating-menu-checkbox-section">
            <div className="floating-menu-title">Triangle Options</div>

            {triangleOptions.map((option) => (
              <div key={option.value} className="floating-menu-checkbox-item">
                <Checkbox
                  value={option.value}
                  onChange={onCheckboxChange}
                  checked={selectedOptions.checkbox.includes(option.value)}
                ></Checkbox>

                <label
                  htmlFor={option.value}
                  className="floating-menu-checkbox-label"
                >
                  {option.label}
                </label>
              </div>
            ))}
          </div>
        </div>
      </OverlayPanel>
    </div>
  );
};

export default FloatingMenu;
