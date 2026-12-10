//import './App.css'
import { useEffect, useState } from 'react'
import Login from './components/Login'
import Signin from './components/Signin'
import Welcome from './components/Welcome'
import { Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from './components/Dashboard'
import Cart from './components/Cart'
import Checkout from './components/Checkout'
import OrderSuccess from './components/OrderSuccess'
import './App.css'
import ProtectedRoute from './components/ProtectedRoute'
import Account from './components/Account'
import Admin from './components/Admin'
import ProductDetail from './components/ProductDetail'
import AdminLayout from './components/AdminLayout'
import AdminOrders from './components/AdminOrders'
import AdminAnalytics from './components/AdminAnalytics'
import AdminUsers from './components/AdminUsers'


const App = () => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('shopping-cart')) || []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('shopping-cart', JSON.stringify(cartItems))
  }, [cartItems])

  return (
    <Routes>
      <Route path='/' element={<Signin />}/>
      <Route path='/login' element={<Login />}/>
      <Route path='/welcome' element={<ProtectedRoute><Welcome /></ProtectedRoute>}/>
      <Route path='/signin' element={<Signin />}/>
      <Route path='/shop' element={<ProtectedRoute><Dashboard cartItems={cartItems} setCartItems={setCartItems} /></ProtectedRoute>}/>
      <Route path='/shopping' element={<ProtectedRoute><Dashboard cartItems={cartItems} setCartItems={setCartItems} /></ProtectedRoute>}/>
      <Route path='/dashboard' element={<ProtectedRoute><Dashboard cartItems={cartItems} setCartItems={setCartItems} /></ProtectedRoute>}/>
      <Route path='/products/:id' element={<ProtectedRoute><ProductDetail cartItems={cartItems} setCartItems={setCartItems} /></ProtectedRoute>}/>
      <Route path='/cart' element={<ProtectedRoute><Cart cartItems={cartItems} setCartItems={setCartItems} /></ProtectedRoute>}/>
      <Route path='/checkout' element={<ProtectedRoute><Checkout cartItems={cartItems} setCartItems={setCartItems} /></ProtectedRoute>}/>
      <Route path='/order-success' element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>}/>
      <Route path='/orders' element={<Navigate to='/shop' replace />}/>
      <Route path='/account' element={<ProtectedRoute><Account /></ProtectedRoute>}/>
      <Route path='/admin' element={<ProtectedRoute requireAdmin><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to='analytics' replace />}/>
        <Route path='products' element={<Admin />}/>
        <Route path='orders' element={<AdminOrders />}/>
        <Route path='analytics' element={<AdminAnalytics />}/>
        <Route path='users' element={<AdminUsers />}/>
      </Route>
      <Route path='*' element={<ProtectedRoute requireAuth={false}><Signin /></ProtectedRoute>}/>
    </Routes>
  )
}

export default App