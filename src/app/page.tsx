import Sidebar from "../components/Sidebar";
import DashboardCard from "../components/DashboardCard";

export default function Home() {
  return (
    <main className="flex bg-black text-white min-h-screen">
      <Sidebar />

      <div className="flex-1 p-10">
        <h1 className="text-5xl font-bold">
          Good Evening, Hari 👋
        </h1>

        <p className="mt-3 text-neutral-400">
          Welcome to your Personal AI Financial Operating System.
        </p>

        <div className="grid grid-cols-2 gap-6 mt-10">
          <DashboardCard
            title="Spendable Money"
            value="RM 8,500"
            subtitle="Available Today"
          />

          <DashboardCard
            title="Upcoming Bills"
            value="RM 2,970"
            subtitle="This Month"
          />

          <DashboardCard
            title="Bitcoin"
            value="RM 5,025"
            subtitle="+RM864 Profit"
          />

          <DashboardCard
            title="Atlas AI"
            value="Healthy"
            subtitle="Looking Good"
          />
        </div>
      </div>
    </main>
  );
}