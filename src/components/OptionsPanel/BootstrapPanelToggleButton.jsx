import React from 'react';

/**
 * Bootstrap Toggle Button for panel collapse/expand
 */
const BootstrapPanelToggleButton = ({ expanded, onClick }) => (
  <button
    type="button"
    className={`btn btn-outline-primary btn-sm panel-toggle-btn`}
    aria-pressed={!expanded}
    aria-label={expanded ? 'Collapse options panel' : 'Expand options panel'}
    onClick={onClick}
    style={{ minWidth: 32, minHeight: 32, borderRadius: '50%', fontWeight: 700 }}
  >
    {expanded ? <span>&#x25C0;</span> : <span>&#x25B6;</span>}
  </button>
);

export default BootstrapPanelToggleButton;
