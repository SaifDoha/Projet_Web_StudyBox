import { Flame } from "lucide-react";
import HeaderDashboard from "../Dashboard/HeaderDashboard";
import "../Dashboard/Dashboard.css";

export default function RevisionHeader({ score }) {
  return (
    <div>
      <HeaderDashboard title="Révision" />
      {score.total > 0 && (
        <div className="revision-stat">
          <Flame size={18} color="#f59e0b" /> {score.correct} / {score.total}
        </div>
      )}
    </div>
  );
}
