import { useState } from 'react'
import './Signin.css'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../api'
import { useAuth } from '../auth/authContext'

const Signin = () => {
    const [email, setEmail] = useState('')
    const [pass, setPass] = useState('')
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const navigate = useNavigate()
    const { login } = useAuth()

    const signIn = async (event) => {
        event.preventDefault()
        setError('')
        setIsSubmitting(true)

        try {
            const result = await apiRequest('/auth/login', {
                method: 'POST',
                body: { email, password: pass }
            })
            login(result)
            navigate('/welcome')
        } catch (requestError) {
            setError(requestError.message)
        } finally {
            setIsSubmitting(false)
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
            <form className="auth-form" onSubmit={signIn}>
                <label>
                    Email address
                    <input name="email" type="email" required value={email} placeholder="you@example.com" onChange={(e)=>setEmail(e.target.value)} />
                </label>
                <label>
                    Password
                    <input name="password" type="password" required value={pass} placeholder="Enter your password" onChange={(e)=>setPass(e.target.value)} />
                </label>
                {error && <p className="auth-error" role="alert">{error}</p>}
                <button className="but" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Signing in...' : 'Sign in'}
                </button>
            </form>
            <p className="auth-switch">New here? <button type="button" onClick={() => navigate('/login')}>Create an account</button></p>
        </section>
    </main>
  )
}

export default Signin