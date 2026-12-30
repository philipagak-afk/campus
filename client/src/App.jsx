
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Marketplace from './pages/Marketplace'
import ProductDetails from './pages/ProductDetails'
import MyListings from './pages/MyListings'
import AddProduct from './pages/AddProduct'
import EditProduct from './pages/EditProduct'
import Profile from './pages/Profile'
import Favourites from './pages/Favourites'
import Messages from './pages/Messages'
import Notifications from './pages/Notifications'

import AdminDashboard from './pages/AdminDashboard'
import AdminUsers from './pages/AdminUsers'
import AdminProducts from './pages/AdminProducts'
import AdminCategories from './pages/AdminCategories'
import AdminReports from './pages/AdminReports'
import AdminUniversities from './pages/AdminUniversities'

import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'
import MainLayout from './layouts/MainLayout'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>

            {/* Student Pages */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/products" element={<Marketplace />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/my-listings" element={<MyListings />} />
            <Route path="/add-product" element={<AddProduct />} />
            <Route path="/edit-product/:id" element={<EditProduct />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/favourites" element={<Favourites />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/notifications" element={<Notifications />} />

            {/* Admin Pages */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/users"
              element={
                <AdminRoute>
                  <AdminUsers />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/products"
              element={
                <AdminRoute>
                  <AdminProducts />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/categories"
              element={
                <AdminRoute>
                  <AdminCategories />
                </AdminRoute>
              }
            />

            <Route
             path="/admin/reports"
             element={
               <AdminRoute>
                  <AdminReports />
               </AdminRoute>
             }
           />

           <Route
             path="/admin/universities"
             element={
               <AdminRoute>
                  <AdminUniversities />
               </AdminRoute>
             }
          />

          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
