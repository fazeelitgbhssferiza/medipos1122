import SettingsHeader from "../settings/SettingsHeader";
import CategorySection from "../settings/CategorySection";
import SystemInfo from "../settings/SystemInfo";

const SettingsPage = () => {
  return (
    <main className="p-6">
      <div className="space-y-6">
        <SettingsHeader />
        <CategorySection />
        <SystemInfo />
      </div>
    </main>
  );
};

export default SettingsPage;
