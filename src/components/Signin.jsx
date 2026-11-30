import { useState } from 'react'
import './Signin.css'
import { useNavigate } from 'react-router-dom'

const Signin = () => {

const [email,setEmail] = useState("")
const [pass,setPass] = useState("")
const navigate = useNavigate()

const check = ()=>
{

    if(email == "abdul@gmail.com" && pass == "12345")
    {
        alert("Login Successfully");
        navigate('/welcome');

    }
    else
    {
        alert("Logined Failed Incorrect Email or Password");

    }

}


  return (
    <main className="auth-page">
        <section className="auth-card">
            <button className="auth-brand" type="button" onClick={() => navigate('/welcome')}>
                <span>O</span> Online Shopping
            </button>
            <div className="auth-heading">
                <p>Welcome back</p>
                <h1>Sign in to your account</h1>
            </div>
            <form className="auth-form" onSubmit={(event) => { event.preventDefault(); check(); }}>
                <label>
                    Email address
                    <input type="email" value={email} placeholder="you@example.com" onChange={(e)=>setEmail(e.target.value)} />
                </label>
                <label>
                    Password
                    <input type="password" value={pass} placeholder="Enter your password" onChange={(e)=>setPass(e.target.value)} />
                </label>
                <button className='but' type="submit">Sign in</button>
            </form>
            <p className="auth-switch">New here? <button type="button" onClick={() => navigate('/login')}>Create an account</button></p>
        </section>
    </main>
  )
}

export default Signin