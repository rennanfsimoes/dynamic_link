import { Outlet } from 'react-router-dom';
import { Header } from './header';

export function HeaderWrapper() {
  return (
    <>
      <Header />
      <div className="flex-1 flex-col items-center justify-center w-full">
        <Outlet />
      </div>
    </>
  );
}
