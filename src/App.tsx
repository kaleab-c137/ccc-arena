import React, { useMemo, useState } from "react";
import { Sidebar } from "./components/layout/Sidebar";
import { Topbar } from "./components/layout/Topbar";
import { Footer } from "./components/layout/Footer";
import { AuthModal } from "./components/ui/AuthModal";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import {
  Home,
  DiscoverGames,
  GameGuideAI,
  Players,
  LookingForGroup,
  Tournaments,
  Live,
  Communities,
  Messages,
  DeveloperHub,
  Profile,
  Admin,
} from "./pages";
import type { Page } from "./types";

export function AppContent() {
  const [page, setPage] = useState<Page>("Home");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { user, profile } = useAuth();

  const title = useMemo(() => {
    if (page === "Home") {
      const name = profile?.display_name || profile?.username || user?.email?.split("@")[0];
      return name ? `Welcome back, ${name}` : "Welcome to CCC Arena";
    }
    return page;
  }, [page, profile, user]);

  const go = (p: Page) => {
    setPage(p);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const content: Record<Page, React.ReactNode> = {
    Home: <Home go={go} />,
    "Discover Games": <DiscoverGames go={go} />,
    "GameGuide AI": <GameGuideAI />,
    Players: <Players />,
    "Looking for Group": <LookingForGroup />,
    Tournaments: <Tournaments />,
    Live: <Live />,
    Communities: <Communities />,
    Messages: <Messages />,
    "Developer Hub": <DeveloperHub />,
    Profile: <Profile />,
    Admin: <Admin />,
  };

  return (
    <div className="app">
      <Sidebar
        page={page}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        onCloseMobile={() => setMobileOpen(false)}
        onNavigate={go}
        onOpenAuth={() => setAuthModalOpen(true)}
      />
      {mobileOpen && (
        <button
          className="mobile-scrim"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <main className={`main ${collapsed ? "wide" : ""}`}>
        <Topbar
          page={page}
          title={title}
          profileOpen={profileOpen}
          onOpenMobile={() => setMobileOpen(true)}
          onToggleProfile={() => setProfileOpen(!profileOpen)}
          onNavigate={go}
          onCloseProfile={() => setProfileOpen(false)}
          onOpenAuth={() => setAuthModalOpen(true)}
        />
        <div className={`content ${page === "Messages" ? "no-pad" : ""}`}>{content[page]}</div>
        {page !== "Messages" && <Footer />}
      </main>
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
