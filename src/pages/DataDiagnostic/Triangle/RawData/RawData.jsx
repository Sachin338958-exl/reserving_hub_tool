import PropTypes from "prop-types";
// import { useDispatch } from 'react-redux';
//import { Test } from './RawData.styles';
import TabsWithFloatingMenu from "../../TabsWithFloatingMenu/TabsWithFloatingMenu";
import RawDataTable from "./RawDataTable/RawDataTable";
import "./RawData.scss";

const RawData = () => {
  // const dispatch = useDispatch()

  return (
    <div className="RawData-component">
      {/* <RawDataTable /> */}
      <TabsWithFloatingMenu />
    </div>
  );
};

export default RawData;
