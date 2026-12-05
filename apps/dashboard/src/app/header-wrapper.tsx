import { Outlet } from 'react-router-dom';
import { Header } from './header';

export function HeaderWrapper() {
  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col w-full selection:bg-blue-600 selection:text-white">
      <Header />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
    </div>
  );
}
