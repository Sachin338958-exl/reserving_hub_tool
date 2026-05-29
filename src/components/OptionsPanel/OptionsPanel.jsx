/**
 * OptionsPanel Component
 * Panel for selecting options with dropdowns
 */

import React, { useState } from 'react';
import ActionButton from '../ActionButton/ActionButton';
import OptionRow from './OptionRow';
import './OptionsPanel.css';
import { useCurrentRoute } from '../../hooks';
import BootstrapPanelToggleButton from './BootstrapPanelToggleButton';

const DEFAULT_OPTIONS_CONFIG = [
  { label: 'Option A', name: 'opt-1', options: [] },
  { label: 'Option B', name: 'opt-2', options: [] },
  { label: 'Option C', name: 'opt-3', options: [] },
];


const OptionsPanel = ({ 
  optionsConfig = DEFAULT_OPTIONS_CONFIG,
  onSubmit = null,
  title = 'Choose Options',
  onCollapseChange = null
}) => {
  const [selectedOptions, setSelectedOptions] = useState({});
  const [collapsed, setCollapsed] = useState(false);
  const currentRoute = useCurrentRoute();
  const isLdfSelection = currentRoute === '/ldf-selection';

  const handleOptionChange = (name, value) => {
    setSelectedOptions(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit(selectedOptions);
    } else {
    }
  };

  // Only call onSubmit when Apply Options is clicked (not on every change)

  const handleToggle = () => {
    setCollapsed(c => {
      const next = !c;
      if (onCollapseChange) onCollapseChange(next);
      return next;
    });
  };

  return (
    <div className={`option-panel-container${collapsed ? ' collapsed' : ''}`}
      style={{ minWidth: collapsed ? 36 : 260, maxWidth: collapsed ? 36 : 400, transition: 'all 0.2s', height: '100vh', position: 'relative', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', overflow: 'hidden' }}>
      {!collapsed && (
        <section 
          className="options-panel"
          aria-label="Options selection panel"
          style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}
        >
          <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 10 }}>
            <BootstrapPanelToggleButton expanded={!collapsed} onClick={handleToggle} />
          </div>
          <h3 className="options-title" style={{ paddingRight: 40 }}>{title}</h3>
          <div className="options-rows" style={{ flex: 1 }}>
            {optionsConfig.map((opt, idx) => {
              let options = opt.options || [];
              // For conditional Ceded Type
              if (opt.conditional && typeof opt.getOptions === 'function') {
                options = opt.getOptions(selectedOptions['Gross/Ceded']);
              }
              return (
                <OptionRow
                  key={opt.name || idx}
                  label={opt.label}
                  name={opt.name}
                  options={options}
                  showDefaultOption={!isLdfSelection}
                  onChange={(e) => handleOptionChange(opt.name, e.target.value)}
                />
              );
            })}
          </div>
          <div className="panel-actions" style={{ display: 'flex' }}>
            <ActionButton 
              label="Apply Options"
              onClick={handleSubmit}
            />
          </div>
        </section>
      )}
      {collapsed && (
        <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 10 }}>
          <BootstrapPanelToggleButton expanded={!collapsed} onClick={handleToggle} />
        </div>
      )}
    </div>
  );
};

export default OptionsPanel;
