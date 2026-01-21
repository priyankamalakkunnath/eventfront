import { useState } from 'react'
import './Login.css'

function Login() {
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoggingIn(true)
    
    const formData = new FormData(e.target)
    const email = formData.get('email') || formData.get('username') // Support both email and username field names
    const password = formData.get('password')
    
    // Prepare request body matching API specification
    const requestBody = {
      email: email,
      password: password
    }
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })
      
      // Check if response is ok before trying to parse JSON
      if (!response.ok) {
        let errorMessage = 'Login failed. Please check your credentials and try again.'
        try {
          const errorData = await response.json()
          if (errorData.message) {
            errorMessage = errorData.message
          } else if (errorData.error) {
            errorMessage = errorData.error
          } else if (typeof errorData === 'object') {
            // Handle field-specific errors
            const errorFields = Object.keys(errorData).map(key => {
              if (Array.isArray(errorData[key])) {
                return `${key}: ${errorData[key].join(', ')}`
              }
              return `${key}: ${errorData[key]}`
            })
            if (errorFields.length > 0) {
              errorMessage = errorFields.join('\n')
            }
          }
        } catch (parseError) {
          // If JSON parsing fails, use status text
          errorMessage = `Login failed with status: ${response.status} ${response.statusText}`
        }
        alert(errorMessage)
        setIsLoggingIn(false)
        return
      }
      
      const data = await response.json()
      
      if (response.ok && data.token) {
        // Login successful
        alert(data.message || 'Login successful')
        
        // Store token for authenticated requests
        localStorage.setItem('eventlog_auth_token', data.token)
        
        // Extract user data from API response
        if (data.user) {
          const username = data.user.username || data.user.email
          const name = data.user.profile?.name || data.user.name || ''
          const organization = data.user.profile?.organization || data.user.organization || ''
          
          // Store user data in localStorage
          const userData = {
            username: username,
            email: data.user.email || email,
            name: name,
            organization: organization,
            id: data.user.id,
            token: data.token
          }
          
          // Merge with existing user data if available
          const existingUserData = localStorage.getItem('eventlog_user_data')
          if (existingUserData) {
            try {
              const existingData = JSON.parse(existingUserData)
              if (existingData.username === username && existingData.selectedPackage) {
                userData.selectedPackage = existingData.selectedPackage
                userData.eventsCreated = existingData.eventsCreated || 0
                userData.companyName = existingData.companyName || organization
              }
            } catch (error) {
              console.error('Error parsing existing user data:', error)
            }
          }
          
          localStorage.setItem('eventlog_user_data', JSON.stringify(userData))
        }
        
        // Redirect to home page after successful login
        window.location.href = '/'
      }
    } catch (error) {
      console.error('Login error:', error)
      
      // Check for CORS errors specifically
      if (error.message && (error.message.includes('CORS') || error.message.includes('Failed to fetch') || error.name === 'TypeError')) {
        alert('CORS Error: The backend server is not allowing requests from this origin.\n\nPlease ensure your backend server has CORS configured to allow requests from http://localhost:5173\n\nFor Django, add django-cors-headers and configure CORS_ALLOWED_ORIGINS in settings.py')
      } else {
        alert('An error occurred during login. Please check your connection and ensure the backend server is running at http://127.0.0.1:8000')
      }
    } finally {
      setIsLoggingIn(false)
    }
  }

  const handleForgotPassword = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const emailValue = formData.get('forgotEmail')
    
    // In a real application, you would send this email to your backend
    console.log('Forgot password requested for:', emailValue)
    
    // Store email for password reset
    setResetEmail(emailValue)
    
    // Show success message and switch to new password view
    alert(`Password reset link has been sent to ${emailValue}. Please check your email.\n\nFor demo purposes, you can proceed to set your new password.`)
    setShowForgotPassword(false)
    setShowNewPassword(true)
  }

  const handleNewPassword = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const newPassword = formData.get('newPassword')
    const confirmPassword = formData.get('confirmPassword')
    
    // Validate passwords match
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match. Please try again.')
      return
    }
    
    // Validate password strength
    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters long.')
      return
    }
    
    // Update password in localStorage (in real app, this would be handled by backend)
    localStorage.setItem(`eventlog_password_${resetEmail}`, newPassword)
    
    alert('Password has been reset successfully! You can now login with your new password.')
    
    // Reset states and return to login
    setShowNewPassword(false)
    setShowForgotPassword(false)
    setResetEmail('')
  }

  // Forgot Password View
  if (showForgotPassword) {
    return (
      <div className="login-container">
        <div className="login-box">
          <div className="login-header">
            <h1>EventLog</h1>
            <h2>Forgot Password</h2>
          </div>
          <form onSubmit={handleForgotPassword} className="login-form">
            <div className="form-group">
              <label htmlFor="forgotEmail">Email Address</label>
              <input
                type="email"
                id="forgotEmail"
                name="forgotEmail"
                placeholder="Enter your email address"
                required
              />
              <p className="form-hint">We'll send you a link to reset your password</p>
            </div>
            <button type="submit" className="login-submit-btn">
              Send Reset Link
            </button>
            <div className="login-footer">
              <a href="#" onClick={(e) => { e.preventDefault(); setShowForgotPassword(false); }}>
                ← Back to Login
              </a>
            </div>
          </form>
        </div>
      </div>
    )
  }

  // New Password View
  if (showNewPassword) {
    return (
      <div className="login-container">
        <div className="login-box">
          <div className="login-header">
            <h1>EventLog</h1>
            <h2>Set New Password</h2>
          </div>
          <form onSubmit={handleNewPassword} className="login-form">
            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input
                type="password"
                id="newPassword"
                name="newPassword"
                placeholder="Enter your new password"
                minLength="6"
                required
              />
              <p className="form-hint">Password must be at least 6 characters</p>
            </div>
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Confirm your new password"
                minLength="6"
                required
              />
            </div>
            <button type="submit" className="login-submit-btn">
              Reset Password
            </button>
            <div className="login-footer">
              <a href="#" onClick={(e) => { e.preventDefault(); setShowNewPassword(false); setShowForgotPassword(true); }}>
                ← Back to Forgot Password
              </a>
            </div>
          </form>
        </div>
      </div>
    )
  }

  // Login View (default)
  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <h1>EventLog</h1>
          <h2>Login to Your Account</h2>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Enter your email address"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              required
            />
          </div>
          <div className="forgot-password-link">
            <a href="#" onClick={(e) => { e.preventDefault(); setShowForgotPassword(true); }}>
              Forgot Password?
            </a>
          </div>
          <button type="submit" className="login-submit-btn" disabled={isLoggingIn}>
            {isLoggingIn ? 'Logging in...' : 'Login'}
          </button>
          <div className="login-footer">
            <a href="/">Back to Home</a>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Login
