/**
 * TableArea Component
 * Main container for displaying table content with optional action buttons
 */

import React from 'react';
import TableButtonsRow from './TableButtonsRow';

const TableArea = ({ 
  children, 
  buttons = null, 
  onButtonClick, 
  buttonsPosition = 'bottom',
  singleRow = false 
}) => {
  return (
    <section 
      className="table-area"
      role="region" 
      aria-label="Table content area"
    >
      {buttonsPosition === 'top' && (
        <TableButtonsRow 
          buttons={buttons}
          onButtonClick={onButtonClick}
          singleRow={singleRow}
          position="top"
        />
      )}
      
      <div className="table-content" role="main">
        {children}
      </div>
      
      {buttonsPosition === 'bottom' && (
        <TableButtonsRow 
          buttons={buttons}
          onButtonClick={onButtonClick}
          singleRow={singleRow}
          position="bottom"
        />
      )}
    </section>
  );
};

export default TableArea;
