interface DashboardTabProps {
    entityId: string;
}

const DashboardTab: React.FC<DashboardTabProps> = ({ entityId }) => {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        border: "1px solid var(--border-subtle)",
      }}
    >
        Dashboard {entityId}
    </div>
  );
};

export default DashboardTab;
