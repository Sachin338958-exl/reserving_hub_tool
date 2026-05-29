/**
 * DefaultOption Component
 * Option element for select dropdowns
 */

import React from 'react';

const DefaultOption = ({ label = '-- SELECT --', value = '' }) => {
  return (
    <option value={value}>{label}</option>
  );
};

export default DefaultOption;
