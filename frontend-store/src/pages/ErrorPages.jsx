import { Link, useLocation } from 'react-router-dom';
import { FiAlertTriangle, FiLock, FiCpu, FiWifiOff } from 'react-icons/fi';

const ErrorPages = () => {
  const { pathname } = useLocation();

  let code = '404';
  let title = 'Page Not Found';
  let message = "The page you are looking for doesn't exist or has been relocated.";
  let icon = <FiAlertTriangle className="h-16 w-16 text-amber-500" />;

  if (pathname.includes('/403')) {
    code = '403';
    title = 'Forbidden';
    message = 'You do not have administrative privileges to view this directory.';
    icon = <FiLock className="h-16 w-16 text-red-500" />;
  } else if (pathname.includes('/500')) {
    code = '500';
    title = 'Server Error';
    message = 'The server encountered an unexpected error. Please try again later.';
    icon = <FiCpu className="h-16 w-16 text-red-500" />;
  } else if (pathname.includes('/maintenance')) {
    code = 'Maintenance';
    title = 'System Upgrades';
    message = 'ShopSphere is currently undergoing scheduled platform updates. We will return shortly.';
    icon = <FiCpu className="h-16 w-16 text-indigo-500" />;
  } else if (pathname.includes('/offline')) {
    code = 'Offline';
    title = 'Connection Lost';
    message = 'No internet connection detected. Please verify your network and retry.';
    icon = <FiWifiOff className="h-16 w-16 text-slate-500" />;
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6 bg-white text-gray-900">
      <div className="max-w-md w-full bg-gray-50 border border-gray-100 rounded-3xl p-8 text-center shadow-md">
        <div className="mb-4 inline-block">{icon}</div>
        <h1 className="text-5xl font-black text-gray-800 mb-2">{code}</h1>
        <h2 className="text-2xl font-bold text-gray-700 mb-4">{title}</h2>
        <p className="text-gray-500 text-sm mb-8 leading-relaxed">{message}</p>
        <Link to="/" className="bg-black hover:bg-gray-800 text-white font-bold py-3 px-6 rounded-xl w-full transition-all inline-block shadow-md">
          Return Home
        </Link>
      </div>
    </div>
  );
};

export default ErrorPages;
