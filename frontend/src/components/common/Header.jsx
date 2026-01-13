import React from 'react';
import { FileText, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Header() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/discovery')}>
          <FileText className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
          <span className="text-lg sm:text-2xl font-bold text-slate-900 hidden sm:inline">TenderFlow AI</span>
          <span className="text-lg sm:hidden font-bold text-slate-900">TF AI</span>
        </div>
        <div className="hidden sm:flex items-center gap-4">
          <div className="text-sm">
            <p className="font-medium text-slate-900">{user.name || 'User'}</p>
            <p className="text-slate-500 text-xs">{user.organizationName || 'Organization'}</p>
          </div>
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
            {user.name?.charAt(0) || 'U'}
          </div>
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-slate-100 rounded-lg transition"
            title="Logout"
          >
            <LogOut className="w-5 h-5 text-slate-600" />
          </button>
        </div>
        <button 
          className="sm:hidden p-2 hover:bg-slate-100 rounded-lg"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <LogOut className="w-5 h-5 text-slate-600" onClick={handleLogout} />
        </button>
      </div>
    </header>
  );
}
