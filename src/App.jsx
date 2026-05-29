import React, { useState } from 'react';
import './App.scss';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './styles/main.scss';
// PrimeReact core and theme
import 'primereact/resources/themes/saga-blue/theme.css';  // choose your theme
import 'primereact/resources/primereact.min.css';

// PrimeIcons
import 'primeicons/primeicons.css';

// PrimeFlex (for flex/grid utilities)
import 'primeflex/primeflex.css';

import 'ag-grid-community/styles/ag-theme-alpine.css';

import { AuthProvider } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';

ModuleRegistry.registerModules([AllCommunityModule]);

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    // <Router>
    //   <div className="app">
    //     <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
    //     <main className={`main-page ${sidebarCollapsed ? 'sidebar-hidden' : 'sidebar-visible'}`}>
    //       <Routes>
    //         <Route path="/valuation" element={<ValuationsModule sidebarCollapsed={sidebarCollapsed} />} />
    //         <Route path="/ldf-selection" element={<LdfSelectionModule sidebarCollapsed={sidebarCollapsed} />} />
    //       </Routes>
    //     </main>
    //   </div>
    // </Router>

    // ----------------------------------------------

     <Router>
      <AuthProvider>
        <div className="app">
          {/* <Sidebar collapsed={sidebarCollapsed} /> */}
          {/* <main className={`main-page ${sidebarCollapsed ? 'sidebar-hidden' : 'sidebar-visible'}`}> */}
            <AppRoutes />
          {/* </main> */}
        </div>
      </AuthProvider>
    </Router>
  
  );
}

export default App;
