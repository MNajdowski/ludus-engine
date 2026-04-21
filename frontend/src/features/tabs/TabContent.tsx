import { Tab } from "../../models";
import DashboardTab from "../editor/Dashboard/DashboardTab";
import WelcomeScreen from "../editor/Welcome/WelcomeScreen";

interface TabContentProps {
    activeTab: Tab | undefined;
}

const TabContent: React.FC<TabContentProps> = ({ activeTab }) => {
    if (!activeTab) return <WelcomeScreen />

    switch (activeTab.entity_ref.resource_type) {
        case "dashboard":
            return <DashboardTab dashboardId={activeTab.entity_ref.id} />
        case "settings":
            return <div>settings</div>
        default:
            return <div>Unrecognized tab</div>
    }

}

export default TabContent
