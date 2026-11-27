import React from 'react'
//import './App.css'
import Login from './components/Login'
import Signin from './components/Signin'
import Welcome from './components/Welcome'
import { BrowserRouter,Route,Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import SystemBanner from './components/SystemBanner'
import ProductCard from './components/ProductCard'
import Dashboard from './components/Dashboard'


const App = () => {
  return (
    <div>
      <Dashboard />

    </div>
  )
}

export default App