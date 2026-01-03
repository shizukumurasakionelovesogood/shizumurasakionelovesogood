import { Box, Settings, Bell, Users, LayoutDashboard } from "lucide-react";
import { Button } from "./ui/button";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

const Header = () => {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border/30 bg-card/30 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-accent animate-pulse-slow">
          <Box className="w-6 h-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            <span className="text-glow">MC</span> Control Panel
          </h1>
          <p className="text-xs text-muted-foreground">Survival World • v1.20.4</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Navigation */}
        <nav className="flex items-center gap-2">
          <NavLink
            to="/"
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )
            }
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Главная</span>
          </NavLink>
          <NavLink
            to="/players"
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )
            }
          >
            <Users className="w-4 h-4" />
            <span>Игроки</span>
          </NavLink>
        </nav>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full" />
        </Button>
        <Button variant="ghost" size="icon">
          <Settings className="w-5 h-5" />
        </Button>
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary/50 to-accent/50 flex items-center justify-center ml-2 border border-border/30">
          <span className="text-sm font-bold text-foreground">A</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
