/**
 * TableButtonsRow Sub-component
 * Manages the display of action buttons in the table area
 */

import React from 'react';
import ActionButton from '../ActionButton/ActionButton';
import './TableButtonsRow.css';

const TableButtonsRow = ({ 
  buttons = [], 
  onButtonClick, 
  singleRow = false,
  position = 'top' 
}) => {
  const buttonClasses = ['table-buttons'];
  if (singleRow) buttonClasses.push('single-row');
  if (position === 'top') buttonClasses.push('buttons-top');
  if (position === 'bottom') buttonClasses.push('buttons-bottom');

  if (!buttons || buttons.length === 0) {
    return null;
  }

  return (
    <div className={buttonClasses.join(' ')} role="toolbar" aria-label="Table actions">
      {buttons.map((btn) => (
        <ActionButton
          key={btn.id}
          label={btn.label}
          onClick={() => onButtonClick?.(btn.id)}
          className="table-btn"
          aria-label={`Action: ${btn.label}`}
        />
      ))}
    </div>
  );
};

export default TableButtonsRow;
