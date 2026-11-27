import React from 'react'
import { useState } from 'react'
import './Signin.css'

const Signin = () => {

const [email,setEmail] = useState("")
const [pass,setPass] = useState("")
const [message,setMessage] = useState("")

const check = ()=>
{

    if(email == "abdul@gmail.com" && pass == "12345")
    {
        setMessage("Logined Successfully!!")
    }

    else
    {

        setMessage("Logined Failed Incorrect Email or Password")

    }

}


  return (
    <div>
        <h1 className='h1'>Welcome to the Signin Page</h1>
        <ul className='ul'>
            <form>
                <label className='lable'>Enter your Email ID : </label>
                <input type="email"  onChange={(e)=>setEmail(e.target.value)}/>

                <label className='lable'>Enter Password : </label>
                <input type="password" onChange={(e)=>setPass(e.target.value)} />
            </form>

            <button className='but' onClick={check}>Sumbit</button>
            <h2 className='h2'>{message}</h2>

        </ul>
    </div>
  )
}

export default Signin