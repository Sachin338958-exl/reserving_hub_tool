import React from 'react';
import './Button.scss';

export default function Button({ label, icon, onClick }) {
  return (
    <button className="custom-button" onClick={onClick}>
      {icon && <i className={`pi ${icon}`}></i>} {label}
    </button>
  );
}