import { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'
import DotSpinnerScreen from '../../../components/DotSpinnerScreen'

const Login = () => {

    const { loading, handleLogin } = useAuth()
    const navigate = useNavigate()

    const [ email, setEmail ] = useState("")
    const [ password, setPassword ] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        await handleLogin({email,password})
        navigate('/home')
    }

    if(loading){
        return <DotSpinnerScreen />
    }


    return (
        <main className="auth-page">
            <Link to="/landing" className="auth-brand" aria-label="PrepMate AI Home">
                <span>PREPMATE</span>
                <span className="auth-brand__pill" aria-hidden="true" />
                <span>AI</span>
            </Link>
            <div className="form-container">
                <div className="auth-header">
                    <h1>Welcome back</h1>
                    <p>Sign in to access your interview reports and preparation plans.</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input
                            onChange={(e) => { setEmail(e.target.value) }}
                            type="email" id="email" name='email' placeholder='Enter email address' />
                    </div>
                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input
                            onChange={(e) => { setPassword(e.target.value) }}
                            type="password" id="password" name='password' placeholder='Enter password' />
                    </div>
                    <button className='button primary-button' >Login</button>
                </form>
                <p className="auth-footer">Don&apos;t have an account? <Link to={"/register"} >Register</Link> </p>
            </div>
        </main>
    )
}

export default Login
