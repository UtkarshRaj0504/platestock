import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-200 p-4 flex justify-between items-center">
      <h1 className="text-xl font-bold">Kitchen Dashboard</h1>
      <div className="flex items-center space-x-4">
        <span>{user?.name} ({user?.role})</span>
      </div>
    </nav>
  );
};

export default Navbar;
