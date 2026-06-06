import { useState } from 'react';
import MatrixBackground from './components/ui/MatrixBackground';
import ToastContainer from './components/ui/ToastContainer';
import Sidebar from './components/layout/Sidebar';
import Dashboard from './pages/Dashboard';
import { ToastProvider } from './hooks/useToast';

export default function App() {
  const [section, setSection] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const effectiveSection =
    section === 'threats' || section === 'logs' || section === 'network'
      ? 'dashboard'
      : section;

  return (
    <ToastProvider>
      <div className="relative min-h-screen grid-bg">
        <MatrixBackground />
        <Sidebar
          active={section}
          onNavigate={setSection}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((c) => !c)}
        />
        <div className="relative z-10">
          <Dashboard section={effectiveSection} sidebarCollapsed={sidebarCollapsed} />
        </div>
        <ToastContainer />
      </div>
    </ToastProvider>
  );
}
