

// src/services/tabComponentService.js
import { TAB_COMPONENT_MAP } from "../constants/tabComponentMap";

// This function returns a component by name safely
export const getTabComponent = (name) => {
  if (!name) return null;

  const component = TAB_COMPONENT_MAP[name];

  if (!component) {
    console.warn(`Component "${name}" not found in TAB_COMPONENT_MAP`);
  }

  return component || null;
};