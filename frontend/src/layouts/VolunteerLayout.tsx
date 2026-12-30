import { Outlet } from 'react-router-dom';
import { ChatAssistantWidget } from '../components/chatbot/ChatAssistantWidget';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';

export function VolunteerLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-stone-50">
      <Navbar variant="volunteer" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <Footer />
      <ChatAssistantWidget />
    </div>
  );
}
