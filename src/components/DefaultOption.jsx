import React from 'react';

export default function DefaultOption({ label = '-- SELECT --', value = '' }) {
  return (
    <option value={value}>{label}</option>
  );
}
