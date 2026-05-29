
// const GenericSingleLayerTabs = () => {

//   useEffect(() => {
//     console.log(`GenericSingleLayerTabs mounted`)
//   }, [])

//   return (
//     <div className="GenericSingleLayerTabs-component">
//       Test content
//     </div>
//   )
// }

import React, { useEffect, Suspense } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import { getTabComponent } from "../../services/tabComponentService";
import "./GenericSingleLayerTabs.scss";

const GenericSingleLayerTabs = ({ tabs = [], extraProps = {}, userRole }) => {
  // Filter tabs based on roles if userRole is provided
  const filteredTabs = tabs.filter(
    (tab) => !tab.roles || !userRole || tab.roles.includes(userRole)
  );

  return (
    <TabView scrollable>
      {filteredTabs.map((tab, index) => {
        const Component = getTabComponent(tab.component);

        return (
          <TabPanel header={tab.title} key={index}>
            <Suspense fallback={<div>Loading...</div>}>
              {Component ? <Component {...extraProps} /> : <div>No Component Found</div>}
            </Suspense>
          </TabPanel>
        );
      })}
    </TabView>
  );
};

export default GenericSingleLayerTabs;
