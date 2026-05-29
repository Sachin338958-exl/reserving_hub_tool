 //src/constants/sideMenuList.js
 export const  menuItems = [
    { id: 0, icon: "pi pi-home", label: "Dashboard", path: "/dashboard", children: [
        // { id: 0, icon: "pi pi-chart-line", label: "Overview", path: "/dashboard/overview" },
    ] },
    { id: 1,  icon: "pi pi-check", label: "Data Checks Module", path: "/data-checks", children: [] },
    { id: 2, icon: "pi pi-chart-bar", label: "LDF Selection Module", path: "/dashboard/ldf-selection" },
    { id: 3, icon: "pi pi-upload", label: "Assumption Bulk Upload", path: "/assumption-upload" },
    { id: 4, icon: "pi pi-money-bill", label: "Valuation Module", path: "/dashboard/valuation" },
    { id: 5, icon: "pi pi-search", label: "Data Diagnostic", path: "/dashboard/data-diagnostic", children: [
      { id: 5.1, icon: "pi pi-chart-line", label: "Triangle", path: "/dashboard/data-diagnostic/triangle",children: [
        { id: 5.11, icon: "", label: "Raw Data", path: "/dashboard/data-diagnostic/triangle/raw-data" },
        { id: 5.12, icon: "", label: "Diagnostic", path: "/dashboard/data-diagnostic/triangle/diagnostic" },
      ] },
      { id: 5.2, icon: "pi pi-search", label: "Summary", path: "/dashboard/data-diagnostic/summary", children: [] },
    ] },
    { id: 6, icon: "pi pi-bolt", label: "Bulk Allocation Trigger", path: "/bulk-allocation" },
    { id: 7, icon: "pi pi-refresh", label: "Allocation Process", path: "/allocation-process" },
    { id: 8, icon: "pi pi-cog", label: "Custom Allocation", path: "/custom-allocation" },
    { id: 9, icon: "pi pi-dollar", label: "Discounting Process", path: "/discounting", children: [] },
  ];
  
// // Bottom section items
// const bottomMenu = [
//   { id: 1, icon: "pi pi-question", name: "Support" },
//   { id: 2, icon: "pi pi-file", name: "Documentation" },
// ];
