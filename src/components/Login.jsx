import React from 'react'
import './Login.css'

const Login = () => {
  const success = ()=>
  {
    <p>Sumbitted Successfully!!!</p>
  }
  return (
    <div>
        <h1 className='h1'>Welcome To Login Page</h1>
        <ul className='log'>
        <form>
          <label className='label'>Name : </label>
          <input type="name" />
          <br />
           <label className='label'>Address : </label>
          <input type="address" />
          <br />
           <label className='label'>Age : </label>
          <input type="age" />
          <br />
           <label className='label'>Mobile : </label>
          <input type="mobile" />
          <br />
           <label className='label'>Email : </label>
          <input type="email" />
          <br />
          <label className='label'>Password : </label>
          <input type="password" />
          <br />
        </form>
        </ul>
        <button className='but'>Sumbit</button>

    </div>
  )
}

export default Login