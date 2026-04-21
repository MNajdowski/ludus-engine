interface DashboardTabProps {
    dashboardId: string;
}

const DashboardTab: React.FC<DashboardTabProps> = ({ dashboardId }) => {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        border: "1px solid var(--color-secondary-5)",
      }}
    >
        Dashboard {dashboardId}
    </div>
  );
};

export default DashboardTab;
