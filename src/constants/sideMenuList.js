 //src/constants/sideMenuList.js
 export const  menuItems = [
    { id: 0, icon: "pi pi-home", label: "Summary", path: "/summary", children: [
        // { id: 0, icon: "pi pi-chart-line", label: "Overview", path: "/summary/overview" },
    ] },
    { id: 1, icon: "pi pi-money-bill", label: "Valuation Module", path: "/summary/valuation" },
    { id: 2, icon: "pi pi-briefcase", label: "Management Reporting", path: "/summary/management-reporting" },
    { id: 3, icon: "pi pi-search", label: "Data Diagnostic", path: "/summary/data-diagnostic", children: [
      { id: 3.1, icon: "pi pi-chart-line", label: "Triangle", path: "/summary/data-diagnostic/triangle",children: [
        { id: 3.11, icon: "", label: "Raw Data", path: "/summary/data-diagnostic/triangle/raw-data" },
        { id: 3.12, icon: "", label: "Diagnostic", path: "/summary/data-diagnostic/triangle/diagnostic" },
      ] },
      { id: 3.2, icon: "pi pi-search", label: "Summary", path: "/summary/data-diagnostic/summary", children: [] },
    ] },
    { id: 4, icon: "pi pi-chart-bar", label: "LDF Selection Module", path: "/summary/ldf-selection" },
    { id: 5, icon: "pi pi-upload", label: "Assumption Bulk Upload", path: "/assumption-upload" },
    { id: 6, icon: "pi pi-bolt", label: "Bulk Allocation Trigger", path: "/summary/bulk-allocation" },
    { id: 7, icon: "pi pi-refresh", label: "Allocation Process", path: "/summary/allocation-process" },
    { id: 8, icon: "pi pi-cog", label: "Custom Allocation", path: "/summary/custom-allocation" },
    { id: 9, icon: "pi pi-dollar", label: "Discounting Process", path: "/summary/discounting", children: [] },
  ];
  
// // Bottom section items
// const bottomMenu = [
//   { id: 1, icon: "pi pi-question", name: "Support" },
//   { id: 2, icon: "pi pi-file", name: "Documentation" },
// ];
