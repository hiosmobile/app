// What goes inside each card on the home page
import { Card } from "../../../design/HiMaterial";
import DateWidget from "../widgets/DateWidget";
import OffersWidget from "../widgets/OffersWidget";
import PointsBalanceWidget from "../widgets/PointsBalanceWidget";
import RewardsCodeWidget from "../widgets/RewardsCodeWidget";
import UsualWidget from "../widgets/UsualWidget";
import WeatherWidget from "../widgets/WeatherWidget";

export default function CardContent({ id, className, isEditing, onOpen }) {
  switch (id) {
    case "rewardsCode":
      return (
        <div
          className="m-0 p-0"
          onClick={() => onOpen("rewardsCode")}
          style={{ cursor: isEditing ? "default" : "pointer" }}
        >
          <RewardsCodeWidget className={className} />
        </div>
      );

    case "pointsBalance":
      return (
        <PointsBalanceWidget
          className={className}
          onClick={() => onOpen("pointsBalance")}
        />
      );

    case "weather":
      return (
        <div
          className="m-0 p-0"
          onClick={() => onOpen("weather")}
          style={{ cursor: isEditing ? "default" : "pointer" }}
        >
          <Card
            className={`${className} h-100 border-0`}
            bodyClass="p-0 h-100 border-0"
          >
            <WeatherWidget />
          </Card>
        </div>
      );

    case "calendar":
      return (
        <div
          className="m-0 p-0"
          onClick={() => onOpen("calendar")}
          style={{ cursor: isEditing ? "default" : "pointer" }}
        >
          <Card
            className={`${className} h-100 border-0`}
            bodyClass="p-0 h-100 border-0"
          >
            <DateWidget isExpanded={false} />
          </Card>
        </div>
      );

    case "offers":
      return <OffersWidget className={className} />;

    case "myUsual":
      return <UsualWidget className={className} />;

    default:
      return null;
  }
}
