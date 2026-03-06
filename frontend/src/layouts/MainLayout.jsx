/* eslint-disable */

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

/**
 * MainLayout — wraps public pages (Landing) with Navbar + Footer.
 */
export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
