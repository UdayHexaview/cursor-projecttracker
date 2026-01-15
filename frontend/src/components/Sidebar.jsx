import React from 'react';
import { Link } from 'react-router-dom';

const Sidebar = () => {
  return (
    <nav className="w-64 bg-gray-800 text-white p-4">
      <ul>
        <li className="mb-4">
          <Link to="/" className="block hover:bg-gray-700 p-2 rounded">
            Dashboard
          </Link>
        </li>
        <li className="mb-4">
          <Link to="/projects" className="block hover:bg-gray-700 p-2 rounded">
            Projects
          </Link>
        </li>
      </ul>
    </nav>
  );
};

export default Sidebar;