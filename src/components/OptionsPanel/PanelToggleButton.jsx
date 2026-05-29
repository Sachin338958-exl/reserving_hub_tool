import React from 'react';

const PanelToggleButton = ({ expanded, onClick }) => (
  <button
    className="panel-toggle-btn"
    aria-label={expanded ? 'Collapse options panel' : 'Expand options panel'}
    onClick={onClick}
    type="button"
  >
    {expanded ? '\u25C0' : '\u25B6'}
  </button>
);

export default PanelToggleButton;
