import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import Home from '@/pages/Home';
import Valuation from '@/pages/Valuation';
import ValuationResult from '@/pages/ValuationResult';
import Appointment from '@/pages/Appointment';
import Orders from '@/pages/Orders';
import OrderDetail from '@/pages/OrderDetail';
import Points from '@/pages/Points';
import Mall from '@/pages/Mall';
import Donation from '@/pages/Donation';

const App: React.FC = () => {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/valuation" element={<Valuation />} />
        <Route path="/valuation/result" element={<ValuationResult />} />
        <Route path="/appointment" element={<Appointment />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<OrderDetail />} />
        <Route path="/points" element={<Points />} />
        <Route path="/mall" element={<Mall />} />
        <Route path="/donation" element={<Donation />} />
      </Routes>
    </AppLayout>
  );
};

export default App;
