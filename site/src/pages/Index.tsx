import Header from "@/components/Header";
import PluginStatus from "@/components/PluginStatus";
import ServerStatus from "@/components/ServerStatus";
import WorldControl from "@/components/WorldControl";
import ConsoleOutput from "@/components/ConsoleOutput";
import PlayerList from "@/components/PlayerList";
import PerformanceChart from "@/components/PerformanceChart";
import QuickCommands from "@/components/QuickCommands";
import BackupManager from "@/components/BackupManager";
import ServerChat from "@/components/ServerChat";
import PluginList from "@/components/PluginList";

const Index = () => {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background gradient orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[100px] animate-float" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-accent/10 blur-[120px] animate-float" style={{ animationDelay: '-3s' }} />
        <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full bg-primary/5 blur-[80px] animate-float" style={{ animationDelay: '-1.5s' }} />
      </div>

      {/* Main content */}
      <div className="relative z-10">
        <Header />
        
        <main className="container mx-auto px-4 py-6 max-w-7xl">
          {/* Plugin Status */}
          <PluginStatus />
          
          {/* Top row - Status */}
          <div className="mb-6">
            <ServerStatus />
          </div>

          {/* Console - Full width block */}
          <div className="mb-6">
            <ConsoleOutput />
          </div>

          {/* Main grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Column 1 - Controls */}
            <div className="space-y-6">
              <WorldControl />
              <QuickCommands />
            </div>

            {/* Column 2 - Performance & Chat */}
            <div className="lg:col-span-2 space-y-6">
              <PerformanceChart />
              <ServerChat />
            </div>

            {/* Column 3 - Players & Plugins */}
            <div className="space-y-6">
              <PlayerList />
              <PluginList />
            </div>
          </div>

          {/* Bottom row */}
          <div className="mt-6">
            <BackupManager />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
