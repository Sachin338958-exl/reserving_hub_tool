//src/layout/LdfOptionFloatMenu/LdfOptionFloatMenu.jsx
import { useState } from "react";
import { AutoComplete } from "primereact/autocomplete";
import { OverlayPanel } from "primereact/overlaypanel";
import { Button } from "primereact/button";
import "./LdfOptionFloatMenu.scss";

// Normalize the selected AutoComplete value into the shape stored in form state.
function getFormattedValue(selectedItem, isMultiple) {
  if (isMultiple) {
    return (
      selectedItem?.map((item) => {
        return item.value;
      }) || []
    );
  }

  return selectedItem?.value || null;
}

// Resolve the selected option object(s) so AutoComplete can display the current value.
function getSelectedValue(item, options, value) {
  if (item.multiple) {
    return options.filter((opt) => {
      return value[item.name]?.includes(opt.value);
    });
  }

  return (
    options.find((opt) => {
      return opt.value === value[item.name];
    }) || null
  );
}

// Get the option list for a field from either static config or a dependent option provider.
function getFieldOptions(item, config, value) {
  if (item.options?.length) {
    return item.options;
  }

  return item.getOptions?.(value[config[0].name]) || [];
}

// Render the floating LDF filter menu and manage field selection state interactions.
function LdfOptionFloatMenu({
  overlayRef,
  config = [],
  value = {},
  onChange,
  onApply,
}) {
  const [filteredMap, setFilteredMap] = useState({});

  // Filter dropdown suggestions based on the user's search text.
  function handleSearch(key, options, query) {
    const filtered = options.filter((opt) =>
      opt.label.toLowerCase().includes(query.toLowerCase()),
    );
    setFilteredMap(function updateFilteredMap(prev) {
      return {
        ...prev,
        [key]: filtered,
      };
    });
  }

  // Save the selected field value and clear any dependent fields that follow it.
  function handleChange(key, selectedItem, isMultiple = false) {
    const formattedValue = getFormattedValue(selectedItem, isMultiple);

    const updated = {
      ...value,
      [key]: formattedValue,
    };

    // Reset dependent fields
    const resetValues = {};
    let reset = false;

    config.forEach(function forEachConfigItem(item) {
      if (item.name === key) reset = true;
      if (reset && item.name !== key) {
        resetValues[item.name] = item.multiple ? [] : null;
      }
    });

    onChange({
      ...updated,
      ...resetValues,
    });
  }

  // Send the current filter payload to the parent and close the overlay.
  function handleApply() {
    const finalPayload = { ...value };

    console.log("Final LDF Selection:", finalPayload);

    if (onApply) onApply(finalPayload);

    overlayRef?.current?.hide();
  }

  return (
    <div className="LdfOptionFloatMenu-component">
      <OverlayPanel
        ref={overlayRef}
        className="generic-floating-overlay"
        dismissable={false}
      >
        <div className="floating-container">
          {config.map(function mapConfigItem(item) {
            const options = getFieldOptions(item, config, value);

            return (
              <div key={item.name} className="floating-field">
                <label className="floating-label">{item.label}</label>
                <div className="floating-input">
                  <AutoComplete
                    value={getSelectedValue(item, options, value)}
                    suggestions={filteredMap[item.name] || options}
                    completeMethod={function completeMethod(e) {
                      handleSearch(item.name, options, e.query);
                    }}
                    field="label"
                    dropdown
                    multiple={item.multiple || false}
                    onChange={function onChangeValue(e) {
                      handleChange(item.name, e.value, item.multiple);
                    }}
                    placeholder={`Select ${item.label}`}
                  />
                  {/* <AutoComplete
                    value={options.find((opt) => opt.value === value[item.name]) || null}
                    suggestions={filteredMap[item.name] || options}
                    completeMethod={(e) => handleSearch(item.name, options, e.query)}
                    field="label"
                    dropdown
                    onChange={(e) => handleChange(item.name, e.value)}
                    placeholder={`Select ${item.label}`}
                    multiple={item.multiple || false}
                  /> */}
                </div>
              </div>
            );
          })}

          {/* Apply Options Button */}
          <div className="floating-actions">
            <Button
              label="Apply Options"
              icon="pi pi-check"
              className="p-button-sm p-button-primary"
              onClick={handleApply}
            />
          </div>
        </div>
      </OverlayPanel>
    </div>
  );
}

export default LdfOptionFloatMenu;
