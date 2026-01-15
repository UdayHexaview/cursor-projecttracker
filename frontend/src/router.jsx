import React from 'react';
import { createBrowserRouter } from 'react-router-dom';

const router = createBrowserRouter([
  {
    path: '/',
    element: <div>Dashboard</div>,
  },
  {
    path: '/projects',
    element: <div>Projects</div>,
  },
]);

export default router;