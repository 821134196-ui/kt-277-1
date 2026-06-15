import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import BasicLayout from './layouts/BasicLayout'
import Dashboard from './pages/Dashboard'
import Categories from './pages/Categories'
import Rules from './pages/Rules'
import Orders from './pages/Orders'
import OrderDetail from './pages/OrderDetail'
import Collectors from './pages/Collectors'
import CollectorDetail from './pages/CollectorDetail'
import Users from './pages/Users'
import UserDetail from './pages/UserDetail'
import Flows from './pages/Flows'
import FlowStats from './pages/FlowStats'

const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<BasicLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="categories" element={<Categories />} />
        <Route path="rules" element={<Rules />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="collectors" element={<Collectors />} />
        <Route path="collectors/:id" element={<CollectorDetail />} />
        <Route path="users" element={<Users />} />
        <Route path="users/:id" element={<UserDetail />} />
        <Route path="flows" element={<Navigate to="/flows/list" replace />} />
        <Route path="flows/list" element={<Flows />} />
        <Route path="flows/stats" element={<FlowStats />} />
      </Route>
    </Routes>
  )
}

export default App
