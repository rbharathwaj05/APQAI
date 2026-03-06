import { Link } from 'react-router-dom';
import Spline from '@splinetool/react-spline';

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="px-8 py-6 flex justify-between items-center z-10 w-full absolute top-0 left-0 bg-transparent">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-600 flex items-center justify-center text-white font-bold text-xl">M</div>
          <span className="font-bold text-xl tracking-tight text-slate-800">MediCore</span>
        </div>
        <div className="flex gap-4">
          <Link to="/login" className="px-5 py-2 text-cyan-700 font-semibold hover:bg-cyan-50 rounded-lg transition-all text-sm">Log in</Link>
          <Link to="/register" className="px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg shadow-md transition-all text-sm">Register</Link>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col md:flex-row items-center w-full min-h-screen relative overflow-hidden">
        <div className="md:w-1/2 flex flex-col justify-center px-8 md:pl-24 pt-20 pb-16 z-10 w-full max-w-2xl bg-gradient-to-r from-slate-50 via-slate-50 to-transparent">
          <div className="inline-block px-4 py-1.5 rounded-full bg-cyan-100/50 border border-cyan-200 text-cyan-800 text-sm font-semibold mb-6 shadow-sm w-fit animate-fade-in-up">
            🤖 AI-Powered Healthcare
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 leading-tight mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Smarter patient care, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">faster than ever.</span>
          </h1>
          <p className="text-lg text-slate-600 mb-8 max-w-md animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Our intelligent portal triage symptoms, routes queries to the right department, and streamlines appointment booking 24/7.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <Link to="/register" className="px-8 py-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-center shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group">
              Get Started
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover:translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </Link>
            <Link to="/login" className="px-8 py-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded-xl text-center shadow-sm hover:shadow-md transition-all">
              Patient Portal Login
            </Link>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-full h-full md:w-3/4 z-0 pointer-events-none opacity-90">
          <Spline scene="https://prod.spline.design/6Wq1Q7YGyM-iab9i/scene.splinecode" />
        </div>
      </main>
    </div>
  );
}
