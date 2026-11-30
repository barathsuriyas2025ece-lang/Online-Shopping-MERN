//import './App.css'
import { useEffect, useState } from 'react'
import Login from './components/Login'
import Signin from './components/Signin'
import Welcome from './components/Welcome'
import { Route, Routes } from 'react-router-dom'
import Dashboard from './components/Dashboard'
import Cart from './components/Cart'
import Checkout from './components/Checkout'
import OrderSuccess from './components/OrderSuccess'
import './App.css'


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
      <Route path='/welcome' element={<Welcome />}/>
      <Route path='/signin' element={<Signin />}/>
      <Route path='/shop' element={<Dashboard cartItems={cartItems} setCartItems={setCartItems} />}/>
      <Route path='/shopping' element={<Dashboard cartItems={cartItems} setCartItems={setCartItems} />}/>
      <Route path='/dashboard' element={<Dashboard cartItems={cartItems} setCartItems={setCartItems} />}/>
      <Route path='/cart' element={<Cart cartItems={cartItems} setCartItems={setCartItems} />}/>
      <Route path='/checkout' element={<Checkout cartItems={cartItems} setCartItems={setCartItems} />}/>
      <Route path='/order-success' element={<OrderSuccess />}/>
    </Routes>
  )
}

export default App