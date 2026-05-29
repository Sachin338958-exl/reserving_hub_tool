import { Outlet } from "react-router-dom";
import "./Triangle.scss";

const Triangle = () => (
  <div className="Triangle-component">
    {/* <h2>Triangle Component</h2> */}
    {/* Render grandchild routes */}
    <Outlet />
  </div>
);

export default Triangle;