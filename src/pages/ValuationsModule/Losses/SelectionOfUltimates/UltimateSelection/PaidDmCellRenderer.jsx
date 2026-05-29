import React from "react";

export const PaidDmCellRenderer = (props) => {
  const { value, node, setActivePath } = props;

  // ✅ Show normal value for Total row
  if (node?.rowPinned) {
    return <span>{value}</span>;
  }

  const navigationMap = {
    "Paid Loss DM Ultimate": {
      level0: "Losses",
      level1: "DM Ultimate",
      level2: "Paid DM",
    },
    "Incurred Loss DM Ultimate": {
      level0: "Losses",
      level1: "DM Ultimate",
      level2: "Incurred DM",
    },
    "Case Outstanding DM Ultimate": {
      level0: "Losses",
      level1: "DM Ultimate",
      level2: "Cases DM",
    },
    "Incurred Loss BF Ultimate - Based on Loss Ratio": {
      level0: "Losses",
      level1: "BF Ultimate",
      level2: "Incurred Loss BF - Based on Selected Loss Ratio",
    },
    "Paid Loss BF Ultimate - Based on Loss Ratio": {
      level0: "Losses",
      level1: "BF Ultimate",
      level2: "Paid Loss BF - Based on Selected Loss Ratio",
    },
    "Ultimate Loss - Based on Selected Loss Ratio": {
      level0: "Losses",
      level1: "Exposure Based",
      level2: "Ultimate Loss - Based on Selected Loss Ratio",
    },
  };

  const handleNavigate = () => {
    const path = navigationMap[props.displayName];
    if (!path) {
      console.warn("No navigation mapping for:", props.displayName);
      return;
    }
    setActivePath(path);
  };

  return (
    <div
      onClick={handleNavigate}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "6px",
        cursor: "pointer",
      }}
    >
      <span>{props.displayName}</span>
      <i className="pi pi-external-link" />
    </div>
  );
};

export default PaidDmCellRenderer;
