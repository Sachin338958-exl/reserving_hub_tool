/**
 * OptionRow Sub-component
 * Individual option row with label and select dropdown
 */

import React from 'react';
import DefaultOption from './DefaultOption';
import './OptionRow.css';

const OptionRow = ({ 
  label, 
  name, 
  options = [],
  showDefaultOption = true,
  onChange 
}) => {
  return (
    <div className="option-row">
      <label htmlFor={name}>{label}</label>
      <select 
        id={name}
        name={name}
        onChange={onChange}
        aria-label={`Select ${label}`}
      >
        {showDefaultOption && <DefaultOption label="-- select --" />}
        {options.map(option => (
          <DefaultOption 
            key={option.value} 
            label={option.label} 
            value={option.value}
          />
        ))}
      </select>
    </div>
  );
};

export default OptionRow;
