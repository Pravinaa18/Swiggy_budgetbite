import { Outlet } from 'react-router-dom';
import { AssistantPanel } from '../components/AssistantPanel';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { ToastContainer } from '../components/ToastContainer';

export function MainLayout() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
      <AssistantPanel />
      <ToastContainer />
    </div>
  );
}
