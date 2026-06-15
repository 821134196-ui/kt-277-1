import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import OrderList from './pages/OrderList';
import OrderDetail from './pages/OrderDetail';
import OrderInspect from './pages/OrderInspect';
import OrderSettle from './pages/OrderSettle';
import Profile from './pages/Profile';
import Schedule from './pages/Schedule';

const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/orders" element={<OrderList />} />
      <Route path="/orders/:id" element={<OrderDetail />} />
      <Route path="/orders/:id/inspect" element={<OrderInspect />} />
      <Route path="/orders/:id/settle" element={<OrderSettle />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/schedule" element={<Schedule />} />
    </Routes>
  );
};

export default App;
