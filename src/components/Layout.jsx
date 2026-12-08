import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
  return (
    <>
      <a href="#main-content" style={{ position: 'absolute', left: -9999 }}>
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" style={{ padding: 16 }}>
        <Outlet />
      </main>
    </>
  );
}