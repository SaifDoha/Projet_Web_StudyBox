import SideBar from "../SideBar";
import Module from "./Module";

import "../Dashboard/Dashboard.css";

export default function ModulePage() {
  return (
    <div className="dashboard-wrapper">
      <SideBar />
      <Module />
    </div>
  );
}
