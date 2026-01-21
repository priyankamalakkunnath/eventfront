import { useState, useEffect, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Html5Qrcode } from 'html5-qrcode'
import './App.css'
import mobileImage from './assets/mobile.png'
import crowdImage from './assets/crowd.png'
import showImage from './assets/show.png'
import BetterQRScanner from './BetterQRScanner'


function App() {
  const [showRegisterForm, setShowRegisterForm] = useState(false)
  const [showLoginForm, setShowLoginForm] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [selectedPackage, setSelectedPackage] = useState(null)
  const [showCompanyPage, setShowCompanyPage] = useState(false)
  const [companyName, setCompanyName] = useState('')
  const [eventsCreated, setEventsCreated] = useState(0)
  const [createdEvent, setCreatedEvent] = useState(null)
  const [showEventDetails, setShowEventDetails] = useState(false)
  const [pendingPackage, setPendingPackage] = useState(null)
  const [isRegistered, setIsRegistered] = useState(false)
  const [showBookingPage, setShowBookingPage] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [ticketQuantity, setTicketQuantity] = useState(1)
  const [bookingName, setBookingName] = useState('')
  const [bookingEmail, setBookingEmail] = useState('')
  const [bookingPhone, setBookingPhone] = useState('')
  const [showStaffLogin, setShowStaffLogin] = useState(false)
  const [isStaffLoggedIn, setIsStaffLoggedIn] = useState(false)
  const [staffUsername, setStaffUsername] = useState('')
  const [showStaffScanner, setShowStaffScanner] = useState(false)
  const [showQRCodeAttendance, setShowQRCodeAttendance] = useState(false)
  const [attendanceQRCode, setAttendanceQRCode] = useState('')
  const [scannedAttendees, setScannedAttendees] = useState([])
  const [showQRCodePage, setShowQRCodePage] = useState(false)
  const [isScannerActive, setIsScannerActive] = useState(false)
  const scannerRef = useRef(null)
  const [showAdminLogin, setShowAdminLogin] = useState(false)
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false)
  const [showAdminDashboard, setShowAdminDashboard] = useState(false)
  const [allBookings, setAllBookings] = useState([])
  const [showSuperAdminLogin, setShowSuperAdminLogin] = useState(false)
  const [isSuperAdminLoggedIn, setIsSuperAdminLoggedIn] = useState(false)
  const [showSuperAdminDashboard, setShowSuperAdminDashboard] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [currentUsername, setCurrentUsername] = useState('')
  const [showTicket, setShowTicket] = useState(false)
  const [ticketData, setTicketData] = useState(null)
  const [scannedAttendee, setScannedAttendee] = useState(null)
  const html5QrCodeRef = useRef(null)
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [isRegistering, setIsRegistering] = useState(false)
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [isPurchasingPackage, setIsPurchasingPackage] = useState(false)
  const [userPackages, setUserPackages] = useState([])
  const [isLoadingPackages, setIsLoadingPackages] = useState(false)
  const [attendanceReport, setAttendanceReport] = useState(null)
  const [isLoadingReport, setIsLoadingReport] = useState(false)
  const [showNewQRScanner, setShowNewQRScanner] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [shareUrl, setShareUrl] = useState('')
  const [isPublicView, setIsPublicView] = useState(false)

  // Save user data to localStorage whenever it changes
  useEffect(() => {
    if (currentUsername && selectedPackage) {
      const userData = {
        username: currentUsername,
        password: localStorage.getItem(`eventlog_password_${currentUsername}`) || '',
        selectedPackage: selectedPackage,
        eventsCreated: eventsCreated,
        companyName: companyName
      }
      localStorage.setItem('eventlog_user_data', JSON.stringify(userData))
    }
  }, [currentUsername, selectedPackage, eventsCreated, companyName])

  // Detect and load shared event links on page load
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const eventParam = urlParams.get('event')
    
    if (eventParam) {
      try {
        console.log('🔗 Shared event link detected!')
        
        // Decode the event data
        const decodedData = atob(eventParam)
        const eventData = JSON.parse(decodedData)
        
        console.log('📅 Loading shared event:', eventData.eventName)
        
        // Set the event data
        setCreatedEvent({
          ...eventData,
          tickets: eventData.tickets,
          ticketPackages: eventData.tickets
        })
        
        // Mark this as a public view (shared link)
        setIsPublicView(true)
        
        // Show event details page
        setShowEventDetails(true)
        
        // Hide all other pages
        setShowCompanyPage(false)
        setShowLoginForm(false)
        setShowRegisterForm(false)
        setShowAdminDashboard(false)
        setShowStaffScanner(false)
        setShowBookingPage(false)
        setShowTicket(false)
        
        // Show welcome message
        setTimeout(() => {
          alert(
            `🎉 Welcome to ${eventData.eventName}!\n\n` +
            `📍 ${eventData.location}\n` +
            `🗓️ ${new Date(eventData.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}\n\n` +
            `✅ You can buy tickets without creating an account!\n` +
            `💳 Guest checkout is available.`
          )
        }, 500)
        
      } catch (error) {
        console.error('❌ Error loading shared event:', error)
        alert('Invalid event link. Please check the URL and try again.')
      }
    }
  }, [])

  // Load bookings and attendance from localStorage when admin dashboard is shown
  useEffect(() => {
    if (showAdminDashboard) {
      const storedBookings = JSON.parse(localStorage.getItem('eventlog_bookings') || '[]')
      setAllBookings(storedBookings)
      
      const storedAttendees = JSON.parse(localStorage.getItem('eventlog_attendance') || '[]')
      setScannedAttendees(storedAttendees)
      
      // Fetch attendance report from backend
      fetchAttendanceReport()
    }
  }, [showAdminDashboard])

  // Fetch attendance report from backend
  const fetchAttendanceReport = async () => {
    setIsLoadingReport(true)
    try {
      const token = localStorage.getItem('eventlog_auth_token')
      const headers = {
        'Content-Type': 'application/json',
      }
      
      if (token) {
        headers['Authorization'] = `Token ${token}`
      }
      
      const response = await fetch('http://127.0.0.1:8000/api/events/attendance/report/', {
        method: 'GET',
        headers: headers
      })
      
      if (response.ok) {
        const data = await response.json()
        setAttendanceReport(data)
      } else {
        console.error('Failed to fetch attendance report')
      }
    } catch (error) {
      console.error('Error fetching attendance report:', error)
    } finally {
      setIsLoadingReport(false)
    }
  }

  // Handle QR Code Scan Success
  const handleQRScanSuccess = async (qrData, parsedData) => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('🎯 handleQRScanSuccess CALLED!')
    console.log('📦 Raw QR Data:', qrData)
    console.log('📋 Parsed Data:', parsedData)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    
    try {
      // Extract order ID from QR data
      let orderId = qrData
      if (parsedData && (parsedData.orderId || parsedData.razorpay_order_id)) {
        orderId = parsedData.orderId || parsedData.razorpay_order_id
      }
      
      console.log('📡 Verifying order ID:', orderId)
      
      // Get auth token
      const token = localStorage.getItem('eventlog_auth_token')
      const headers = {
        'Content-Type': 'application/json'
      }
      if (token) {
        headers['Authorization'] = `Token ${token}`
      }

      // Get event ID
      const eventId = createdEvent?.id || null
      
      // Prepare request
      const requestBody = {
        qr_data: orderId,
        scan_location: 'Main Entrance',
        device_info: 'QR Scanner'
      }
      
      if (eventId) {
        requestBody.event_id = eventId
      }

      // Call verification API
      console.log('📡 API Request:', {
        url: 'http://127.0.0.1:8000/api/events/verify-qr/',
        method: 'POST',
        body: requestBody
      })
      
      const verifyResponse = await fetch('http://127.0.0.1:8000/api/events/verify-qr/', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(requestBody)
      })

      console.log('📡 API Response Status:', verifyResponse.status)

      if (!verifyResponse.ok) {
        const errorData = await verifyResponse.json()
        console.error('❌ Verification failed:', errorData)
        const errorMsg = errorData.message || errorData.error || errorData.detail || 'Unknown error'
        
        // Show error but DON'T close scanner in continuous mode
        alert(`❌ Ticket Verification Failed\n\n${errorMsg}\n\nOrder ID: ${orderId}\n\n♾️ Scanner continues - ready for next ticket`)
        
        // Don't close scanner - continuous scanning will handle next ticket
        // setShowNewQRScanner(false)  // Disabled for continuous scanning
        return
      }

      const verifyData = await verifyResponse.json()
      console.log('✅ API Response Data:', verifyData)
      console.log('📊 Scan Details:', {
        valid: verifyData.valid,
        status: verifyData.status,
        scan_count: verifyData.scan_details?.scan_count,
        first_scan_at: verifyData.scan_details?.first_scan_at,
        current_scan_at: verifyData.scan_details?.current_scan_at
      })

      // Check if scan should be displayed
      const status = (verifyData.status || '').toUpperCase()
      const isValidScan = verifyData.valid === true || 
                         status === 'ALLOWED' || 
                         status === 'DUPLICATE'

      if (isValidScan) {
        // Extract attendee info
        const ticketHolderEmail = verifyData.ticket_details?.ticket_holder_email || 
                                 verifyData.ticket_details?.user_email || ''
        
        const ticketHolderName = verifyData.ticket_details?.ticket_holder_name || 
                                 verifyData.ticket_details?.user_name || 
                                 ticketHolderEmail?.split('@')[0] || 
                                 'Unknown'

        const attendeeInfo = {
          name: ticketHolderName,
          email: ticketHolderEmail,
          ticket: verifyData.ticket_details?.ticket_type || 'General Admission',
          entry: verifyData.scan_details?.scan_location || 'Main Entrance',
          photo: 'https://via.placeholder.com/80',
          verified: true,
          status: verifyData.status,
          message: verifyData.message,
          attendanceMarked: verifyData.attendance_marked,
          orderId: verifyData.ticket_details?.razorpay_order_id || orderId,
          paymentId: verifyData.ticket_details?.razorpay_payment_id || '',
          amount: verifyData.ticket_details?.amount_rupees || verifyData.ticket_details?.amount || '',
          paymentStatus: verifyData.ticket_details?.payment_status || 'paid',
          paymentDate: verifyData.ticket_details?.payment_date || '',
          quantity: verifyData.ticket_details?.quantity || 1,
          scanId: verifyData.scan_details?.scan_id || verifyData.scan_details?.id,
          scannedAt: verifyData.scan_details?.current_scan_at || verifyData.scan_details?.scanned_at || new Date().toISOString(),
          scannedBy: verifyData.scan_details?.scanned_by || staffUsername || '',
          scanLocation: verifyData.scan_details?.scan_location || 'Main Entrance',
          scanCount: verifyData.scan_details?.scan_count || 1,
          firstScan: verifyData.scan_details?.first_scan_at || verifyData.scan_details?.first_scan || verifyData.scan_details?.first_scanned_at,
          reason: verifyData.reason || ''
        }

        // Add to attendance records
        const newAttendee = {
          id: attendeeInfo.scanId || Date.now(),
          name: attendeeInfo.name,
          email: attendeeInfo.email,
          checkInTime: new Date(attendeeInfo.scannedAt).toLocaleString(),
          method: 'QR Scan',
          ticketType: attendeeInfo.ticket,
          entryGate: attendeeInfo.entry,
          status: status === 'DUPLICATE' ? 'duplicate' : 'present',
          verified: true,
          orderId: attendeeInfo.orderId,
          paymentId: attendeeInfo.paymentId,
          amount: attendeeInfo.amount,
          scanCount: attendeeInfo.scanCount,
          firstScan: attendeeInfo.firstScan,
          companyName: companyName,
          eventName: createdEvent?.name || ''
        }

        // Update state
        const updatedAttendees = [...scannedAttendees, newAttendee]
        setScannedAttendees(updatedAttendees)
        console.log('💾 Saving attendance record:', newAttendee)
        console.log('📊 Total attendees now:', updatedAttendees.length)

        // Save to localStorage
        localStorage.setItem('eventlog_attendance', JSON.stringify(updatedAttendees))
        console.log('✅ Attendance saved to localStorage')

        // ♾️ DON'T close scanner - continuous scanning mode
        // setShowNewQRScanner(false)  // Commented out for continuous scanning
        console.log('♾️ Scanner stays active - ready for next scan')

        // Show result message with detailed information
        if (status === 'DUPLICATE') {
          const firstScanTime = attendeeInfo.firstScan ? new Date(attendeeInfo.firstScan).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }) : 'Unknown'
          
          const currentScanTime = new Date(attendeeInfo.scannedAt).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
          
          alert(`⚠️ DUPLICATE SCAN - ALREADY CHECKED IN\n\n` +
                `📋 Ticket Details:\n` +
                `Name: ${newAttendee.name}\n` +
                `Email: ${newAttendee.email}\n` +
                `Order ID: ${newAttendee.orderId}\n\n` +
                `🔄 Scan History:\n` +
                `Total Scans: ${attendeeInfo.scanCount} time(s)\n` +
                `First Scan: ${firstScanTime}\n` +
                `Current Scan: ${currentScanTime}\n\n` +
                `${verifyData.reason || 'This ticket was already used for entry'}\n\n` +
                `⚠️ Scan recorded for tracking purposes.`)
        } else {
          const scanTime = new Date(attendeeInfo.scannedAt).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
          
          alert(`✅ CHECK-IN SUCCESSFUL!\n\n` +
                `📋 Ticket Details:\n` +
                `Name: ${newAttendee.name}\n` +
                `Email: ${newAttendee.email}\n` +
                `Ticket Type: ${newAttendee.ticketType}\n` +
                `Order ID: ${newAttendee.orderId}\n\n` +
                `🕐 Check-in Time:\n` +
                `${scanTime}\n\n` +
                `✅ Attendance marked successfully!\n` +
                `Entry granted.`)
        }
      } else {
        // Don't close scanner - show error and continue
        // setShowNewQRScanner(false)  // Commented out for continuous scanning
        alert(`❌ INVALID TICKET\n\n${verifyData.message || 'This ticket is not valid for entry.'}\n\n♾️ Scanner continues - ready for next ticket`)
      }
    } catch (error) {
      console.error('❌ Error processing QR code:', error)
      // Don't close scanner - show error and continue
      // setShowNewQRScanner(false)  // Commented out for continuous scanning
      alert(`❌ ERROR\n\n${error.message}\n\nPlease try again.\n\n♾️ Scanner continues - ready for next ticket`)
    }
  }

  // Fetch user packages from backend when company page is shown
  useEffect(() => {
    const fetchUserPackages = async () => {
      if (showCompanyPage && isLoggedIn && selectedPackage) {
        setIsLoadingPackages(true)
        try {
          const token = localStorage.getItem('eventlog_auth_token')
          const headers = {
            'Content-Type': 'application/json',
          }
          
          if (token) {
            headers['Authorization'] = `Token ${token}`
          }
          
          const response = await fetch('http://127.0.0.1:8000/api/packages/', {
            method: 'GET',
            headers: headers
          })
          
          if (response.ok) {
            const packagesData = await response.json()
            setUserPackages(Array.isArray(packagesData) ? packagesData : [])
          } else {
            console.error('Failed to fetch packages:', response.status)
            setUserPackages([])
          }
        } catch (error) {
          console.error('Error fetching packages:', error)
          setUserPackages([])
        } finally {
          setIsLoadingPackages(false)
        }
      }
    }
    
    fetchUserPackages()
  }, [showCompanyPage, isLoggedIn, selectedPackage])

  const handleRegisterClick = () => {
    setShowRegisterForm(true)
    setShowLoginForm(false) // Ensure login form is closed when opening registration
  }

  const handleCloseRegister = () => {
    setShowRegisterForm(false)
    setShowLoginForm(false) // Also close login form
  }

  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    setIsRegistering(true)
    
    const formData = new FormData(e.target)
    const name = formData.get('fullName')
    const email = formData.get('email')
    const organization = formData.get('organization')
    
    // Prepare request body matching API specification
    const requestBody = {
      name: name,
      email: email,
      organization: organization
    }
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })
      
      // Check if response is ok before trying to parse JSON
      if (!response.ok) {
        let errorMessage = 'Registration failed. Please try again.'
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
          errorMessage = `Registration failed with status: ${response.status} ${response.statusText}`
        }
        alert(errorMessage)
        setIsRegistering(false)
        return
      }
      
      const data = await response.json()
      
      if (response.ok) {
        // Registration successful – assume backend emails username & password
        alert(
          (data.message || 'Account created successfully!') +
          '\n\nYour username and password have been sent to your email address.' +
          '\nPlease check your inbox and use those credentials to log in.'
        )
        
        // Optionally store minimal user info (no password) for reference
        if (data.user) {
          const username = data.user.username || data.user.email?.split('@')[0] || email.split('@')[0]
          setCurrentUsername(username)
          setCompanyName(data.user.organization || organization)
          
          const userData = {
            username: username,
            email: data.user.email || email,
            name: data.user.name || name,
            organization: data.user.organization || organization,
            id: data.user.id,
            date_joined: data.user.date_joined || new Date().toISOString()
          }
          localStorage.setItem('eventlog_user_data', JSON.stringify(userData))
        }
        
        // Mark as registered but DO NOT auto-login
        setIsRegistered(true)
        setShowRegisterForm(false)
        setShowLoginForm(true) // take user to login so they use emailed credentials
      }
    } catch (error) {
      console.error('Registration error:', error)
      
      // Check for CORS errors specifically
      if (error.message && (error.message.includes('CORS') || error.message.includes('Failed to fetch') || error.name === 'TypeError')) {
        alert('CORS Error: The backend server is not allowing requests from this origin.\n\nPlease ensure your backend server has CORS configured to allow requests from http://localhost:5173\n\nFor Django, add django-cors-headers and configure CORS_ALLOWED_ORIGINS in settings.py')
      } else {
        alert('An error occurred during registration. Please check your connection and ensure the backend server is running at http://127.0.0.1:8000')
      }
    } finally {
      setIsRegistering(false)
    }
  }

  const handleLoginClick = (e) => {
    e.preventDefault()
    setShowLoginForm(true)
    setShowRegisterForm(false) // Ensure registration form is closed when opening login
  }

  const handleCloseLogin = () => {
    setShowLoginForm(false)
    setShowRegisterForm(false) // Also close registration form
    setShowForgotPassword(false)
    setShowNewPassword(false)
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
    setShowLoginForm(true)
    setResetEmail('')
  }

  const handleLoginSubmit = async (e) => {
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
          
          setCurrentUsername(username)
          setCompanyName(organization)
          
          // Store user data in localStorage
          const userData = {
            username: username,
            email: data.user.email || email,
            name: name,
            organization: organization,
            id: data.user.id,
            token: data.token
          }
          
          // Merge with existing user data if available (to preserve selectedPackage, etc.)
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
          
          // Restore saved package/event state (UI will still show packages after login)
          if (userData.selectedPackage) {
            setSelectedPackage(userData.selectedPackage)
            setEventsCreated(userData.eventsCreated || 0)
            setCompanyName(userData.companyName || organization)
          }
        }
        
        // Set logged in state
        setIsLoggedIn(true)
        setIsRegistered(true)
        setShowLoginForm(false)
        setShowRegisterForm(false) // Ensure registration form is closed
        
        // If no existing package, show packages section
        setShowCompanyPage(false)
        setShowEventDetails(false)
        
        // If there's a pending package, purchase it automatically
        const currentPendingPackage = pendingPackage
        setPendingPackage(null)
        
        if (currentPendingPackage) {
          // Automatically purchase the pending package
          setTimeout(() => {
            handlePackagePurchase(currentPendingPackage)
          }, 500)
        } else {
          // Scroll to packages section after login
          setTimeout(() => {
            window.scrollTo(0, 0)
            setTimeout(() => {
              const packagesSection = document.getElementById('packages')
              if (packagesSection) {
                packagesSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            }, 50)
          }, 100)
        }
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

  const packages = {
    basic: {
      name: 'Basic',
      price: 49,
      period: 'month',
      maxEvents: 5,
      features: [
        'Up to 5 Events per Month',
        '100 Participants per Event',
        'Basic Event Logs',
        'Email Support',
        'Standard Templates'
      ]
    },
    professional: {
      name: 'Professional',
      price: 99,
      period: 'month',
      maxEvents: 10,
      features: [
        'Up to 10 Events per Month',
        '500 Participants per Event',
        'Advanced Event Logs',
        'Priority Email Support',
        'Custom Templates',
        'Analytics Dashboard',
        'API Access'
      ]
    },
    enterprise: {
      name: 'Enterprise',
      price: 199,
      period: 'month',
      maxEvents: 15,
      features: [
        'Up to 15 Events per Month',
        'Unlimited Participants',
        'Comprehensive Event Logs',
        '24/7 Priority Support',
        'Full Customization',
        'Advanced Analytics',
        'Full API Access',
        'Dedicated Account Manager'
      ]
    }
  }

  // QR Scanner functions
  const startQRScanner = async () => {
    try {
      const readerElement = document.getElementById('qr-reader')
      if (!readerElement) return

      readerElement.innerHTML = ''

      const html5QrCode = new Html5Qrcode("qr-reader")
      scannerRef.current = html5QrCode

      const qrCodeSuccessCallback = (decodedText, decodedResult) => {
        try {
          // Try to parse as JSON (if it's our QR code format)
          let attendeeData
          try {
            attendeeData = JSON.parse(decodedText)
          } catch {
            // If not JSON, treat as plain text (name or ID)
            attendeeData = { name: decodedText }
          }

          // Check if attendee already exists
          const existingAttendee = scannedAttendees.find(a => 
            a.name === (attendeeData.name || decodedText) || 
            a.id === attendeeData.id
          )

          if (!existingAttendee) {
            const newAttendee = {
              id: Date.now(),
              name: attendeeData.name || attendeeData.eventName || decodedText || 'Unknown',
              email: attendeeData.email || '',
              checkInTime: new Date().toLocaleString(),
              method: 'QR Scan',
              status: 'present',
              companyName: companyName,  // Add company info for filtering
              eventName: createdEvent?.name || ''
            }
            
            // Update state
            const updatedAttendees = [...scannedAttendees, newAttendee]
            setScannedAttendees(updatedAttendees)
            
            // Save to localStorage for persistence
            localStorage.setItem('eventlog_attendance', JSON.stringify(updatedAttendees))
            console.log('✅ Attendance record saved:', newAttendee.name)
            
            // Show success feedback with both toast and alert
            showScanMessage(`✓ ${newAttendee.name} checked in!`, 'success')
            
            // Also show a detailed alert
            setTimeout(() => {
              alert(`✅ CHECK-IN SUCCESSFUL!\n\n` +
                    `Name: ${newAttendee.name}\n` +
                    `Email: ${newAttendee.email || 'N/A'}\n` +
                    `Time: ${newAttendee.checkInTime}\n` +
                    `Status: ✓ Present\n\n` +
                    `Attendance record saved!`)
            }, 100)
          } else {
            // Show already checked in message
            showScanMessage(`⚠ ${existingAttendee.name} already checked in`, 'error')
            
            // Also show alert
            setTimeout(() => {
              alert(`⚠️ ALREADY CHECKED IN\n\n` +
                    `Name: ${existingAttendee.name}\n` +
                    `Original Check-in: ${existingAttendee.checkInTime}\n` +
                    `Status: Already Present\n\n` +
                    `This attendee was already checked in earlier.`)
            }, 100)
          }
        } catch (error) {
          console.error('Error processing QR code:', error)
        }
      }

      const config = {
        fps: 10,
        qrbox: { width: 400, height: 400 },
        aspectRatio: 1.0
      }

      await html5QrCode.start(
        { facingMode: "environment" },
        config,
        qrCodeSuccessCallback,
        (errorMessage) => {
          // Errors are handled silently for better UX
        }
      )
    } catch (err) {
      console.error('Error starting scanner:', err)
      alert('Unable to start camera. Please check camera permissions.')
      setIsScannerActive(false)
    }
  }

  const stopQRScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop()
        await scannerRef.current.clear()
      } catch (err) {
        console.error('Error stopping scanner:', err)
      }
      scannerRef.current = null
    }
    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.stop()
        await html5QrCodeRef.current.clear()
      } catch (err) {
        console.error('Error stopping HTML5 QR scanner:', err)
      }
      html5QrCodeRef.current = null
    }
    const readerElement = document.getElementById('qr-reader')
    if (readerElement) {
      readerElement.innerHTML = ''
    }
    setIsScannerActive(false)
    setScannedAttendee(null)
  }

  // New scanner function for the new design
  const startNewScanner = async () => {
    try {
      setIsScannerActive(true)
      setScannedAttendee(null)

      // Wait for the DOM to update
      await new Promise(resolve => setTimeout(resolve, 100))

      // Initialize HTML5 QR Code scanner
      const html5QrCode = new Html5Qrcode("camera")
      html5QrCodeRef.current = html5QrCode

      const qrCodeSuccessCallback = async (decodedText, decodedResult) => {
        try {
          console.log('🎯 QR CODE DETECTED! Raw data:', decodedText)
          console.log('🎯 QR Code result object:', decodedResult)
          
          // Pause scanner temporarily to prevent multiple scans
          if (html5QrCodeRef.current) {
            try {
              await html5QrCodeRef.current.pause(true)
              console.log('✓ Scanner paused successfully')
            } catch (pauseError) {
              console.warn('⚠️ Could not pause scanner:', pauseError)
            }
          } else {
            console.warn('⚠️ html5QrCodeRef.current is null, cannot pause')
          }

          // Extract QR data
          let qrData = decodedText
          let ticketData = null
          
          try {
            ticketData = JSON.parse(decodedText)
            // Extract order ID from ticket data if it's JSON
            qrData = ticketData.orderId || ticketData.razorpay_order_id || decodedText
          } catch {
            // If not JSON, treat as plain text (order ID)
            qrData = decodedText
          }
          
          console.log('Verifying QR data:', qrData)

          // Get auth token
          const token = localStorage.getItem('eventlog_auth_token')
          const headers = {
            'Content-Type': 'application/json'
          }
          if (token) {
            headers['Authorization'] = `Token ${token}`
          }

          // Get current event ID
          const eventId = createdEvent?.id || 1
          
          console.log('📡 Preparing API call...')
          console.log('   Event ID:', eventId)
          console.log('   QR Data:', qrData)
          console.log('   Auth Token:', token ? 'Present' : 'Missing')

          // Call verification API
          const requestBody = {
              qr_data: qrData,
              event_id: eventId,
              scan_location: 'Main Entrance',
              device_info: 'Scanner #1'
          }
          
          console.log('📡 Sending verification request:', requestBody)
          
          const verifyResponse = await fetch('http://127.0.0.1:8000/api/events/verify-qr/', {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(requestBody)
          })

          console.log('📡 Verification response status:', verifyResponse.status)

          if (!verifyResponse.ok) {
            let errorMessage = 'QR verification failed'
            let errorDetails = ''
            try {
              const errorData = await verifyResponse.json()
              console.error('Verification error:', errorData)
              errorMessage = errorData.message || errorData.error || errorMessage
              if (errorData.ticket_details) {
                errorDetails = `\n\nTicket Status: ${errorData.ticket_details.status || 'Unknown'}`
              }
            } catch (e) {
              errorMessage = `Verification failed: ${verifyResponse.status}`
            }
            
            alert(`❌ TICKET VERIFICATION FAILED\n\n` +
                  `${errorMessage}${errorDetails}\n\n` +
                  `Please check the QR code or contact support.`)
            // Resume scanner for next scan
            if (html5QrCodeRef.current) {
              try {
                await html5QrCodeRef.current.resume()
              } catch (e) {
                console.error('Error resuming scanner:', e)
              }
            }
            return
          }

          const verifyData = await verifyResponse.json()
          console.log('Verification response:', verifyData)
          console.log('Verification status:', verifyData.status)
          console.log('Verification valid:', verifyData.valid)

          // Check if ticket should be displayed (ALLOWED or DUPLICATE should both show attendee card)
          // Backend returns valid:false for duplicates, but we still want to show the card
          const status = (verifyData.status || '').toUpperCase()
          const isValidScan = verifyData.valid === true || 
                             status === 'ALLOWED' || 
                             status === 'DUPLICATE'
          
          console.log('Normalized status:', status)
          console.log('Is valid scan?', isValidScan)
          console.log('Should show attendee card:', isValidScan)

          if (isValidScan) {
            // Extract ticket holder email - try multiple field names from API response
            const ticketHolderEmail = verifyData.ticket_details?.ticket_holder_email || 
                                     verifyData.ticket_details?.user_email || 
                                     ticketData?.email || 
                                     ''
            
            // Extract ticket holder name - try multiple sources
            const ticketHolderName = verifyData.ticket_details?.ticket_holder_name || 
                                     verifyData.ticket_details?.user_name || 
                                     ticketData?.name || 
                                     ticketHolderEmail?.split('@')[0] || 
                                     'Unknown'
            
            console.log('Extracted ticket holder info:', {
              email: ticketHolderEmail,
              name: ticketHolderName,
              rawTicketDetails: verifyData.ticket_details
            })
            
            // Create attendee info with verified data
            const attendeeInfo = {
              name: ticketHolderName,
              email: ticketHolderEmail,
              ticket: ticketData?.ticketType || verifyData.ticket_details?.ticket_type || 'General Admission',
              entry: verifyData.scan_details?.scan_location || 'Main Entrance',
              photo: 'https://via.placeholder.com/80',
              // Verification details
              verified: true,
              status: verifyData.status,
              message: verifyData.message,
              attendanceMarked: verifyData.attendance_marked,
              // Ticket details
              orderId: verifyData.ticket_details?.razorpay_order_id || qrData,
              paymentId: verifyData.ticket_details?.razorpay_payment_id || '',
              amount: verifyData.ticket_details?.amount_rupees || verifyData.ticket_details?.amount || '',
              paymentStatus: verifyData.ticket_details?.payment_status || 'paid',
              paymentDate: verifyData.ticket_details?.payment_date || '',
              quantity: ticketData?.quantity || verifyData.ticket_details?.quantity || 1,
              // Scan details
              scanId: verifyData.scan_details?.scan_id || verifyData.scan_details?.id,
              scannedAt: verifyData.scan_details?.scanned_at || new Date().toISOString(),
              scannedBy: verifyData.scan_details?.scanned_by || '',
              scanLocation: verifyData.scan_details?.scan_location || 'Main Entrance',
              scanCount: verifyData.scan_details?.scan_count || 1,
              firstScan: verifyData.scan_details?.first_scan || verifyData.scan_details?.first_scanned_at
            }
            
            console.log('Setting verified attendee:', attendeeInfo)
            setScannedAttendee(attendeeInfo)
            
            // Show immediate success notification based on scan type
            if (attendeeInfo.scanCount === 1) {
              console.log('✅ First check-in successful!')
              // Show brief success message
              setTimeout(() => {
                console.log('Attendee card should now be visible with GREEN background')
              }, 100)
          } else {
              console.log('⚠️ Duplicate scan detected - already checked in')
              // Show warning for duplicate
              setTimeout(() => {
                console.log('Attendee card should now be visible with ORANGE background')
              }, 100)
            }
          } else {
            // Ticket is denied or invalid
            const errorMsg = `❌ INVALID TICKET - ENTRY DENIED\n\n` +
                           `Status: ${verifyData.status || 'DENIED'}\n` +
                           `${verifyData.message || verifyData.error || 'This ticket is not valid for entry.'}\n\n` +
                           `Please verify the ticket or contact support.`
            
            alert(errorMsg)
            console.error('❌ Invalid ticket detected:', {
              status: verifyData.status,
              message: verifyData.message,
              fullResponse: verifyData
            })
            
            // Resume scanner for next scan
            if (html5QrCodeRef.current) {
              try {
                await html5QrCodeRef.current.resume()
              } catch (e) {
                console.error('Error resuming scanner:', e)
              }
            }
          }
        } catch (error) {
          console.error('Error processing QR code:', error)
          alert(`❌ TICKET VERIFICATION ERROR\n\n` +
                `Failed to verify the scanned ticket.\n\n` +
                `Error: ${error.message}\n\n` +
                `Please try scanning again or contact support.`)
          // Resume scanner on error
          if (html5QrCodeRef.current) {
            try {
              await html5QrCodeRef.current.resume()
            } catch (e) {
              console.error('Error resuming scanner:', e)
            }
          }
        }
      }

      // Simplified config for better compatibility
      const config = {
        fps: 10,
        qrbox: 250,  // Fixed size for reliability
        aspectRatio: 1.0
      }

      console.log('🎬 Starting HTML5 QR scanner...')
      console.log('📋 Config:', config)
      console.log('📸 Camera element ID: camera')

      // Get available cameras first
      try {
        const devices = await Html5Qrcode.getCameras()
        console.log('📹 Available cameras:', devices.length)
        devices.forEach((device, i) => {
          console.log(`   Camera ${i + 1}: ${device.label || 'Unknown'}`)
        })
        
        if (devices.length === 0) {
          throw new Error('No cameras found! Please check camera permissions.')
        }
      } catch (err) {
        console.error('❌ Error checking cameras:', err)
        alert('⚠️ Cannot access camera!\n\nPlease:\n1. Allow camera permissions\n2. Close other apps using camera\n3. Use "Upload QR Image" option instead')
        setIsScannerActive(false)
        return
      }

      let scanAttempts = 0
      await html5QrCode.start(
        { facingMode: "environment" },
        config,
        qrCodeSuccessCallback,
        (errorMessage) => {
          // Count scan attempts
          scanAttempts++
          
          // Log periodically
          if (scanAttempts % 50 === 0) {
            console.log(`📸 Scanning... (${scanAttempts} attempts) - Move QR code 15-20cm from camera`)
          }
          
          // Log non-NotFoundException errors
          if (errorMessage && !errorMessage.includes('NotFoundException')) {
            console.warn('⚠️ Scanner error:', errorMessage)
          }
        }
      )
      
      console.log('✓ Scanner started successfully and waiting for QR codes...')
      console.log('📸 Point camera at QR code. Detection logs will appear when QR is found.')
      console.log('💡 Make sure QR code is:')
      console.log('   - Well lit')
      console.log('   - In focus (not too close or far)')
      console.log('   - Fully visible in the camera frame')
      console.log('   - Not blurry')
    } catch (err) {
      console.error('Error starting scanner:', err)
      alert('Camera access denied or not available')
      setIsScannerActive(false)
    }
  }

  const handleApproveEntry = async () => {
    if (scannedAttendee) {
      // Add to scanned attendees list with all verification details
      const newAttendee = {
        id: scannedAttendee.scanId || Date.now(),
        name: scannedAttendee.name,
        email: scannedAttendee.email || '',
        checkInTime: new Date(scannedAttendee.scannedAt || new Date()).toLocaleString(),
        method: 'QR Scan',
        ticketType: scannedAttendee.ticket,
        entryGate: scannedAttendee.entry,
        status: 'present',
        verified: true,
        orderId: scannedAttendee.orderId,
        paymentId: scannedAttendee.paymentId,
        amount: scannedAttendee.amount,
        scanCount: scannedAttendee.scanCount,
        firstScan: scannedAttendee.firstScan,
        companyName: companyName,  // Add company info for filtering
        eventName: createdEvent?.name || ''
      }
      
      // Update state
      const updatedAttendees = [...scannedAttendees, newAttendee]
      setScannedAttendees(updatedAttendees)
      
      // Save to localStorage for persistence
      localStorage.setItem('eventlog_attendance', JSON.stringify(updatedAttendees))
      console.log('✅ Attendance record saved to localStorage')
      
      // Reset for next scan
      setScannedAttendee(null)
      
      // Show detailed success message
      alert(`✅ ENTRY APPROVED - CHECK-IN SUCCESSFUL!\n\n` +
            `Name: ${newAttendee.name}\n` +
            `Email: ${newAttendee.email || 'N/A'}\n` +
            `Ticket Type: ${newAttendee.ticketType || 'Standard'}\n` +
            `Check-in Time: ${newAttendee.checkInTime}\n` +
            `Status: ✓ Present\n\n` +
            `Attendance record saved successfully!`)
      
      // Resume scanner for next scan
      if (html5QrCodeRef.current) {
        try {
          await html5QrCodeRef.current.resume()
          console.log('Scanner resumed')
        } catch (e) {
          console.error('Error resuming scanner:', e)
        }
      }
    }
  }

  const handleDenyEntry = async () => {
    const deniedAttendee = scannedAttendee
    setScannedAttendee(null)
    
    alert(`❌ ENTRY DENIED\n\n` +
          `The entry for ${deniedAttendee?.name || 'this attendee'} has been denied.\n` +
          `No attendance record was created.\n\n` +
          `Reason: Manual rejection by staff`)
    
    console.log('❌ Entry denied for:', deniedAttendee?.name)
    
    // Resume scanner for next scan
    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.resume()
        console.log('Scanner resumed')
      } catch (e) {
        console.error('Error resuming scanner:', e)
      }
    }
  }

  const showScanMessage = (message, type) => {
    const readerElement = document.getElementById('qr-reader')
    if (readerElement) {
      // Remove existing messages
      const existingMsg = readerElement.querySelector('.scan-success-message, .scan-error-message')
      if (existingMsg) {
        existingMsg.remove()
      }

      const msgElement = document.createElement('div')
      msgElement.className = type === 'success' ? 'scan-success-message' : 'scan-error-message'
      msgElement.textContent = message
      readerElement.appendChild(msgElement)
      setTimeout(() => {
        msgElement.remove()
      }, 3000)
    }
  }

  // Cleanup scanner on unmount
  useEffect(() => {
    return () => {
      stopQRScanner()
    }
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDropdown && !event.target.closest('.dropdown-container')) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showDropdown])

  const handlePackagePurchase = async (packageKey) => {
    // Check if user is logged in
    if (!isLoggedIn) {
      // Show register form first if not registered, otherwise show login form
      if (!isRegistered) {
        setShowRegisterForm(true)
      } else {
        setShowLoginForm(true)
      }
      // Store the package key to purchase after login/registration
      setPendingPackage(packageKey)
      return
    }
    
    // Get the package details
    const purchasedPackage = packages[packageKey]
    if (!purchasedPackage) {
      alert('Invalid package selected.')
      return
    }
    
    // Convert USD price to INR and then to paise (smallest currency unit)
    // Assuming 1 USD = 83 INR (you can adjust this conversion rate)
    // Formula: USD * 83 (INR per USD) * 100 (paise per INR) = amount in paise
    const usdToInrRate = 83
    const amountInRupees = purchasedPackage.price * usdToInrRate
    const amount = Math.round(amountInRupees * 100) // Convert to paise (e.g., $49 -> 4,067 INR -> 406,700 paise)
    
    console.log('Package purchase amount calculation:', {
      priceUSD: purchasedPackage.price,
      amountInRupees: amountInRupees,
      amountInPaise: amount
    })
    
    setIsPurchasingPackage(true)
    
    try {
      // Get authentication token
      const token = localStorage.getItem('eventlog_auth_token')
      
      // Prepare request headers
      const headers = {
        'Content-Type': 'application/json',
      }
      
      // Add authorization token if available
      if (token) {
        headers['Authorization'] = `Token ${token}` // Adjust based on your backend auth format (Bearer, Token, etc.)
      }
      
      // Call payment API to create order
      const response = await fetch('http://127.0.0.1:8000/api/payments/create-order/', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ amount: amount })
      })
      
      // Check if response is ok
      if (!response.ok) {
        let errorMessage = 'Failed to create payment order. Please try again.'
        try {
          const errorData = await response.json()
          if (errorData.message) {
            errorMessage = errorData.message
          } else if (errorData.error) {
            errorMessage = errorData.error
          } else if (typeof errorData === 'object') {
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
          errorMessage = `Failed to create order with status: ${response.status} ${response.statusText}`
        }
        alert(errorMessage)
        setIsPurchasingPackage(false)
        return
      }
      
      const data = await response.json()
      
      if (data.order_id) {
        // Order created successfully
        console.log('Order created:', data)
        
        // Initialize Razorpay payment
        const options = {
          key: data.key, // Razorpay key from backend
          amount: data.amount, // Amount in paise
          currency: data.currency || 'INR',
          name: 'EventLog',
          description: `Payment for ${purchasedPackage.name} Package`,
          order_id: data.order_id,
          handler: async function (response) {
            // Payment successful - verify payment
            await handlePaymentVerification(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature,
              packageKey,
              purchasedPackage,
              data
            )
          },
          prefill: {
            email: JSON.parse(localStorage.getItem('eventlog_user_data') || '{}').email || '',
            name: JSON.parse(localStorage.getItem('eventlog_user_data') || '{}').name || '',
          },
          theme: {
            color: '#6366f1'
          },
          modal: {
            ondismiss: function() {
              // User closed the payment modal
              setIsPurchasingPackage(false)
              alert('Payment cancelled')
            }
          }
        }
        
        // Open Razorpay payment modal
        const razorpay = new window.Razorpay(options)
        razorpay.on('payment.failed', function (response) {
          console.error('Payment failed:', response.error)
          alert(`Payment failed: ${response.error.description || 'Unknown error'}`)
          setIsPurchasingPackage(false)
        })
        
        razorpay.open()
      } else {
        alert('Order creation failed. Please try again.')
        setIsPurchasingPackage(false)
      }
    } catch (error) {
      console.error('Package purchase error:', error)
      
      // Check for CORS errors specifically
      if (error.message && (error.message.includes('CORS') || error.message.includes('Failed to fetch') || error.name === 'TypeError')) {
        alert('CORS Error: The backend server is not allowing requests from this origin.\n\nPlease ensure your backend server has CORS configured to allow requests from http://localhost:5173')
      } else {
        alert('An error occurred during package purchase. Please check your connection and ensure the backend server is running at http://127.0.0.1:8000')
      }
      setIsPurchasingPackage(false)
    }
  }

  // Handle payment verification after Razorpay payment
  const handlePaymentVerification = async (razorpay_order_id, razorpay_payment_id, razorpay_signature, packageKey, purchasedPackage, orderData) => {
    try {
      setIsPurchasingPackage(true) // Keep loading state during verification
      
      // Get authentication token
      const token = localStorage.getItem('eventlog_auth_token')
      
      // Prepare request headers
      const headers = {
        'Content-Type': 'application/json',
      }
      
      // Add authorization token if available
      if (token) {
        headers['Authorization'] = `Token ${token}`
      }
      
      // Call verify API
      const verifyResponse = await fetch('http://127.0.0.1:8000/api/payments/verify/', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          razorpay_order_id: razorpay_order_id,
          razorpay_payment_id: razorpay_payment_id,
          razorpay_signature: razorpay_signature
        })
      })
      
      // Check if response is ok
      if (!verifyResponse.ok) {
        let errorMessage = 'Payment verification failed. Please contact support.'
        try {
          const errorData = await verifyResponse.json()
          if (errorData.message) {
            errorMessage = errorData.message
          } else if (errorData.error) {
            errorMessage = errorData.error
          }
        } catch (parseError) {
          errorMessage = `Verification failed with status: ${verifyResponse.status} ${verifyResponse.statusText}`
        }
        alert(errorMessage)
        setIsPurchasingPackage(false)
        return
      }
      
      const verifyData = await verifyResponse.json()
      
      if (verifyData.message && verifyData.payment) {
        // Payment verified successfully
        console.log('Payment verified:', verifyData)
        
        // Store payment details in localStorage
        const paymentData = {
          order_id: verifyData.payment.order_id,
          payment_id: verifyData.payment.payment_id,
          amount: verifyData.payment.amount,
          amount_in_rupees: verifyData.payment.amount_in_rupees,
          currency: verifyData.payment.currency,
          status: verifyData.payment.status,
          user_email: verifyData.payment.user_email,
          created_at: verifyData.payment.created_at,
          package: packageKey,
          packageName: purchasedPackage.name
        }
        
        // Store payment in localStorage
        const existingPayments = JSON.parse(localStorage.getItem('eventlog_payments') || '[]')
        existingPayments.push(paymentData)
        localStorage.setItem('eventlog_payments', JSON.stringify(existingPayments))
        
        // Also update order data with payment info
        const updatedOrderData = {
          order_id: verifyData.payment.order_id,
          amount: verifyData.payment.amount,
          currency: verifyData.payment.currency,
          key: orderData?.key || '',
          payment_id: verifyData.payment.payment_id,
          package: packageKey,
          packageName: purchasedPackage.name,
          status: verifyData.payment.status,
          timestamp: new Date().toISOString()
        }
        
        const existingOrders = JSON.parse(localStorage.getItem('eventlog_orders') || '[]')
        existingOrders.push(updatedOrderData)
        localStorage.setItem('eventlog_orders', JSON.stringify(existingOrders))
        
        // Create package on backend
        try {
          const packageResponse = await fetch('http://127.0.0.1:8000/api/packages/create/', {
            method: 'POST',
            headers: headers,
            body: JSON.stringify({
              price: purchasedPackage.price,
              total_events: purchasedPackage.maxEvents
            })
          })
          
          if (!packageResponse.ok) {
            let errorMessage = 'Failed to create package. Please contact support.'
            try {
              const errorData = await packageResponse.json()
              if (errorData.message) {
                errorMessage = errorData.message
              } else if (errorData.error) {
                errorMessage = errorData.error
              }
            } catch (parseError) {
              errorMessage = `Failed to create package with status: ${packageResponse.status} ${packageResponse.statusText}`
            }
            console.error('Package creation error:', errorMessage)
            // Continue with activation even if package creation fails (for now)
          } else {
            const packageData = await packageResponse.json()
            console.log('Package created:', packageData)
            
            // Store package data in localStorage
            const packageInfo = {
              id: packageData.id,
              price: packageData.price,
              total_events: packageData.total_events,
              created_at: packageData.created_at,
              updated_at: packageData.updated_at,
              packageKey: packageKey,
              packageName: purchasedPackage.name
            }
            
            const existingPackages = JSON.parse(localStorage.getItem('eventlog_user_packages') || '[]')
            existingPackages.push(packageInfo)
            localStorage.setItem('eventlog_user_packages', JSON.stringify(existingPackages))
          }
        } catch (packageError) {
          console.error('Package creation error:', packageError)
          // Continue with activation even if package creation API fails
        }
        
        // Activate the package on frontend
        setSelectedPackage(purchasedPackage)
        setEventsCreated(0) // Reset events count when purchasing a new package
        setShowCompanyPage(true)
        
        // Show success message
        alert(`Payment verified successfully!\n\nOrder ID: ${verifyData.payment.order_id}\nPayment ID: ${verifyData.payment.payment_id}\nAmount: ${verifyData.payment.currency} ${verifyData.payment.amount_in_rupees}\nStatus: ${verifyData.payment.status}\n\nPackage ${purchasedPackage.name} has been activated.`)
        
        // LocalStorage persistence is handled by useEffect on selectedPackage
      } else {
        alert('Payment verification failed. Please contact support.')
      }
    } catch (error) {
      console.error('Payment verification error:', error)
      
      // Check for CORS errors specifically
      if (error.message && (error.message.includes('CORS') || error.message.includes('Failed to fetch') || error.name === 'TypeError')) {
        alert('CORS Error: The backend server is not allowing requests from this origin.\n\nPlease ensure your backend server has CORS configured to allow requests from http://localhost:5173')
      } else {
        alert('An error occurred during payment verification. Please check your connection and ensure the backend server is running at http://127.0.0.1:8000')
      }
    } finally {
      setIsPurchasingPackage(false)
    }
  }

  // Handle ticket payment verification after Razorpay payment
  const handleTicketPaymentVerification = async (razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingData) => {
    try {
      // Get authentication token
      const token = localStorage.getItem('eventlog_auth_token')
      
      // Prepare request headers
      const headers = {
        'Content-Type': 'application/json',
      }
      
      // Add authorization token if available
      if (token) {
        headers['Authorization'] = `Token ${token}`
      }
      
      // Prepare verification payload (works for both logged-in and guest users)
      const verifyPayload = {
        razorpay_order_id: razorpay_order_id,
        razorpay_payment_id: razorpay_payment_id,
        razorpay_signature: razorpay_signature
      }
      
      // Add guest info if it's a guest purchase (no auth token)
      if (!token && bookingData.guest_name) {
        verifyPayload.guest_name = bookingData.guest_name
        verifyPayload.guest_email = bookingData.guest_email
        verifyPayload.guest_phone = bookingData.guest_phone
        console.log('🎫 Verifying guest purchase with:', verifyPayload)
      }
      
      // Call verify-ticket API
      const verifyResponse = await fetch('http://127.0.0.1:8000/api/payments/verify-ticket/', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(verifyPayload)
      })
      
      // Check if response is ok
      if (!verifyResponse.ok) {
        let errorMessage = 'Ticket payment verification failed. Please contact support.'
        try {
          const errorData = await verifyResponse.json()
          if (errorData.message) {
            errorMessage = errorData.message
          } else if (errorData.error) {
            errorMessage = errorData.error
          }
        } catch (parseError) {
          errorMessage = `Verification failed with status: ${verifyResponse.status} ${verifyResponse.statusText}`
        }
        alert(errorMessage)
        return
      }
      
      const verifyData = await verifyResponse.json()
      
      if (verifyData.message && verifyData.ticket_payment) {
        // Payment verified successfully
        console.log('Ticket payment verified:', verifyData)
        
        // Get company information from user data
        const userDataString = localStorage.getItem('eventlog_user_data')
        let currentCompanyName = companyName
        let currentCompanyId = null
        try {
          if (userDataString) {
            const userData = JSON.parse(userDataString)
            currentCompanyName = userData.organization || userData.companyName || companyName
            currentCompanyId = userData.id || null
          }
        } catch (e) {
          console.error('Error parsing user data:', e)
        }
        
        // Save booking to admin dashboard with verified payment information
        const newBooking = {
          id: Date.now(),
          name: bookingData.name,
          email: bookingData.email,
          phone: bookingData.phone || '',
          eventName: bookingData.eventName,
          ticketType: bookingData.ticketType,
          quantity: bookingData.quantity,
          totalPrice: bookingData.totalPrice,
          bookingDate: new Date().toLocaleString(),
          companyName: currentCompanyName,
          companyId: currentCompanyId,
          isGuest: bookingData.isGuest || false,
          orderId: verifyData.ticket_payment.razorpay_order_id,
          razorpay_order_id: verifyData.ticket_payment.razorpay_order_id,
          packageName: createdEvent?.packageName || selectedPackage?.name || 'Basic',
          packageType: createdEvent?.packageType || selectedPackage?.name?.toLowerCase() || 'basic',
          paymentInfo: {
            orderId: verifyData.ticket_payment.razorpay_order_id,
            ticketPaymentId: verifyData.ticket_payment.id,
            razorpayPaymentId: verifyData.ticket_payment.razorpay_payment_id,
            amount: verifyData.ticket_payment.amount,
            amountInRupees: verifyData.ticket_payment.amount_in_rupees,
            currency: 'INR',
            status: verifyData.ticket_payment.status,
            userEmail: verifyData.ticket_payment.user_email || bookingData.email,
            guestEmail: verifyData.ticket_payment.guest_email || null,
            guestName: verifyData.ticket_payment.guest_name || null,
            guestPhone: verifyData.ticket_payment.guest_phone || null,
            isGuestPurchase: verifyData.ticket_payment.is_guest_purchase || false,
            createdAt: verifyData.ticket_payment.created_at
          }
        }
        setAllBookings(prev => [...prev, newBooking])
        
        // Store bookings in localStorage for persistence
        const existingBookings = JSON.parse(localStorage.getItem('eventlog_bookings') || '[]')
        existingBookings.push(newBooking)
        localStorage.setItem('eventlog_bookings', JSON.stringify(existingBookings))
        
        // 🎫 DECREASE TICKET QUANTITY AFTER SUCCESSFUL PURCHASE
        if (createdEvent && createdEvent.tickets) {
          console.log('📊 Current event tickets before purchase:', createdEvent.tickets)
          
          // Update ticket quantities
          const updatedTickets = createdEvent.tickets.map(ticket => {
            if (ticket.name === bookingData.ticketType) {
              const newQuantity = Math.max(0, ticket.quantity - bookingData.quantity)
              console.log(`🎫 Updating ${ticket.name}: ${ticket.quantity} → ${newQuantity} (sold: ${bookingData.quantity})`)
              return { ...ticket, quantity: newQuantity }
            }
            return ticket
          })
          
          // Update the createdEvent state with new quantities
          const updatedEvent = { ...createdEvent, tickets: updatedTickets }
          setCreatedEvent(updatedEvent)
          console.log('✅ Event state updated with new ticket quantities')
          
          // Also update localStorage to persist the change
          try {
            const storedEvents = JSON.parse(localStorage.getItem('eventlog_events') || '[]')
            const updatedStoredEvents = storedEvents.map(event => {
              // Match by event name or ID
              if (event.eventName === bookingData.eventName || event.name === bookingData.eventName || event.id === createdEvent.id) {
                console.log(`📝 Updating stored event: ${event.eventName || event.name}`)
                return { ...event, tickets: updatedTickets }
              }
              return event
            })
            localStorage.setItem('eventlog_events', JSON.stringify(updatedStoredEvents))
            console.log('✅ localStorage updated with new ticket quantities')
          } catch (e) {
            console.error('❌ Error updating localStorage:', e)
          }
        }
        
        const purchaseType = bookingData.isGuest ? '🎫 Guest Purchase' : '🎫 Registered User Purchase'
        alert(`${purchaseType}\n\nTicket payment verified successfully!\n\nOrder ID: ${verifyData.ticket_payment.razorpay_order_id}\nPayment ID: ${verifyData.ticket_payment.razorpay_payment_id}\nAmount: ₹${verifyData.ticket_payment.amount_in_rupees.toFixed(2)}\nStatus: ${verifyData.ticket_payment.status}\n\n👤 Buyer Information:\nName: ${bookingData.name}\nEmail: ${bookingData.email}\nPhone: ${bookingData.phone || 'N/A'}\n\n🎟️ Ticket Details:\nEvent: ${bookingData.eventName}\nTicket Type: ${bookingData.ticketType}\nQuantity: ${bookingData.quantity}\nTotal Price: $${bookingData.totalPrice.toFixed(2)}\n\n✅ Ticket sent to ${bookingData.email}\n\nThank you for your booking!`)
        
        // Prepare ticket data with all booking details
        const ticketInfo = {
          bookingId: newBooking.id,
          name: bookingData.name,
          email: bookingData.email,
          phone: bookingData.phone || '',
          eventName: bookingData.eventName,
          ticketType: bookingData.ticketType,
          quantity: bookingData.quantity,
          totalPrice: bookingData.totalPrice,
          orderId: verifyData.ticket_payment.razorpay_order_id,
          paymentId: verifyData.ticket_payment.razorpay_payment_id,
          ticketPaymentId: verifyData.ticket_payment.id,
          amount: verifyData.ticket_payment.amount_in_rupees,
          status: verifyData.ticket_payment.status,
          bookingDate: newBooking.bookingDate,
          eventDate: createdEvent?.startDate || '',
          eventTime: createdEvent?.startTime || '',
          eventLocation: createdEvent?.location || '',
          timestamp: new Date().toISOString(),
          isGuest: bookingData.isGuest || false
        }
        
        // Set ticket data and show ticket
        setTicketData(ticketInfo)
        setShowTicket(true)
        
        // Close booking page
        setShowBookingPage(false)
        
        // Save ticket image to backend after a short delay to ensure ticket is rendered
        setTimeout(async () => {
          try {
            console.log('🎫 Generating and saving ticket image to backend...')
            
            // Get the QR code SVG
            const qrSvg = document.querySelector('.ticket-id-card svg')
            if (!qrSvg) {
              console.error('QR code SVG not found')
              return
            }

            const svgData = new XMLSerializer().serializeToString(qrSvg)
            const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
            const svgUrl = URL.createObjectURL(svgBlob)

            // Create canvas
            const canvas = document.createElement('canvas')
            canvas.width = 800
            canvas.height = 400
            const ctx = canvas.getContext('2d')

            // Draw background
            const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
            gradient.addColorStop(0, '#667eea')
            gradient.addColorStop(1, '#764ba2')
            ctx.fillStyle = gradient
            ctx.fillRect(0, 0, canvas.width, canvas.height)

            // Draw white ticket card
            const cardX = 50
            const cardY = 50
            const cardWidth = canvas.width - 100
            const cardHeight = canvas.height - 100

            // Draw card shadow
            ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
            ctx.fillRect(cardX + 5, cardY + 5, cardWidth, cardHeight)
            
            // Draw card with rounded corners
            ctx.fillStyle = '#ffffff'
            ctx.beginPath()
            const radius = 20
            ctx.moveTo(cardX + radius, cardY)
            ctx.lineTo(cardX + cardWidth - radius, cardY)
            ctx.quadraticCurveTo(cardX + cardWidth, cardY, cardX + cardWidth, cardY + radius)
            ctx.lineTo(cardX + cardWidth, cardY + cardHeight - radius)
            ctx.quadraticCurveTo(cardX + cardWidth, cardY + cardHeight, cardX + cardWidth - radius, cardY + cardHeight)
            ctx.lineTo(cardX + radius, cardY + cardHeight)
            ctx.quadraticCurveTo(cardX, cardY + cardHeight, cardX, cardY + cardHeight - radius)
            ctx.lineTo(cardX, cardY + radius)
            ctx.quadraticCurveTo(cardX, cardY, cardX + radius, cardY)
            ctx.closePath()
            ctx.fill()

            // Draw top border
            const borderGradient = ctx.createLinearGradient(cardX, cardY, cardX + cardWidth, cardY)
            borderGradient.addColorStop(0, '#667eea')
            borderGradient.addColorStop(0.5, '#764ba2')
            borderGradient.addColorStop(1, '#f093fb')
            ctx.fillStyle = borderGradient
            ctx.fillRect(cardX, cardY, cardWidth, 6)

            // Draw text
            ctx.fillStyle = '#1a1a1a'
            ctx.font = 'bold 32px Arial'
            ctx.fillText(ticketInfo.name, cardX + 30, cardY + 60)

            ctx.fillStyle = '#667eea'
            ctx.font = '600 20px Arial'
            ctx.fillText(ticketInfo.eventName, cardX + 30, cardY + 95)

            ctx.fillStyle = '#888'
            ctx.font = '500 14px Arial'
            ctx.fillText('Type:', cardX + 30, cardY + 140)
            ctx.fillStyle = '#1a1a1a'
            ctx.font = '600 14px Arial'
            ctx.fillText(ticketInfo.ticketType, cardX + 100, cardY + 140)

            if (ticketInfo.eventDate) {
              ctx.fillStyle = '#888'
              ctx.font = '500 14px Arial'
              ctx.fillText('Date:', cardX + 30, cardY + 170)
              ctx.fillStyle = '#1a1a1a'
              ctx.font = '600 14px Arial'
              ctx.fillText(new Date(ticketInfo.eventDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), cardX + 100, cardY + 170)
            }

            ctx.fillStyle = '#888'
            ctx.font = '500 14px Arial'
            ctx.fillText('Qty:', cardX + 30, cardY + 200)
            ctx.fillStyle = '#1a1a1a'
            ctx.font = '600 14px Arial'
            ctx.fillText(`${ticketInfo.quantity} ${ticketInfo.quantity === 1 ? 'ticket' : 'tickets'}`, cardX + 100, cardY + 200)

            ctx.fillStyle = '#999'
            ctx.font = '11px monospace'
            ctx.fillText(`ID: ${ticketInfo.orderId.slice(-8).toUpperCase()}`, cardX + 30, cardY + 240)

              // Draw QR code and save
              const img = new Image()
              img.onload = async () => {
                ctx.drawImage(img, cardX + cardWidth - 200, cardY + 60, 150, 150)
                
                console.log('✅ Ticket image drawn on canvas successfully')
                
                // Convert canvas to blob
                canvas.toBlob(async (blob) => {
                  if (!blob) {
                    console.error('❌ Failed to create blob from canvas')
                    URL.revokeObjectURL(svgUrl)
                    return
                  }
                  
                  console.log('✅ Canvas converted to blob:', blob.type, blob.size, 'bytes')
                  
                  if (blob) {
                  // Create FormData to send the image
                  const formData = new FormData()
                  formData.append('ticket_image', blob, `ticket-${ticketInfo.orderId.slice(-8)}.png`)
                  formData.append('order_id', ticketInfo.orderId)  // Backend expects 'order_id'
                  formData.append('razorpay_order_id', ticketInfo.orderId)
                  formData.append('event_name', ticketInfo.eventName)
                  formData.append('ticket_type', ticketInfo.ticketType)
                  formData.append('quantity', ticketInfo.quantity)
                  formData.append('event_date', ticketInfo.eventDate ? new Date(ticketInfo.eventDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '')
                  formData.append('amount', ticketInfo.amount)
                  formData.append('recipient_email', ticketInfo.email)  // Email to send ticket to

                  console.log('📤 Sending ticket data to backend:')
                  console.log('  - order_id:', ticketInfo.orderId)
                  console.log('  - razorpay_order_id:', ticketInfo.orderId)
                  console.log('  - Event:', ticketInfo.eventName)
                  console.log('  - Type:', ticketInfo.ticketType)
                  console.log('  - Quantity:', ticketInfo.quantity)
                  console.log('  - Date:', ticketInfo.eventDate)
                  console.log('  - Amount:', ticketInfo.amount)
                  console.log('  - Recipient Email:', ticketInfo.email)
                  console.log('  - Image size:', blob.size, 'bytes')

                  // Send to backend (optional auth for guest purchases)
                  const saveHeaders = {}
                  if (headers['Authorization']) {
                    saveHeaders['Authorization'] = headers['Authorization']
                  }
                  
                  const saveResponse = await fetch('http://127.0.0.1:8000/api/payments/save-ticket-image/', {
                    method: 'POST',
                    headers: saveHeaders,
                    body: formData
                  })

                  if (saveResponse.ok) {
                    const saveData = await saveResponse.json()
                    console.log('✅ Ticket image saved successfully:', saveData)
                    console.log('🔗 Ticket URL:', saveData.ticket.ticket_image_url)
                  } else {
                    const errorData = await saveResponse.json()
                    console.error('❌ Failed to save ticket image:', errorData)
                    console.error('❌ Status:', saveResponse.status)
                    console.error('❌ Error details:', JSON.stringify(errorData, null, 2))
                    console.error('❌ FormData sent:', {
                      order_id: ticketInfo.orderId,
                      razorpay_order_id: ticketInfo.orderId,
                      event_name: ticketInfo.eventName,
                      ticket_type: ticketInfo.ticketType,
                      quantity: ticketInfo.quantity,
                      event_date: ticketInfo.eventDate,
                      amount: ticketInfo.amount,
                      recipient_email: ticketInfo.email
                    })
                  }
                  
                  URL.revokeObjectURL(svgUrl)
                }
              }, 'image/png')
            }
            img.onerror = () => {
              console.error('Failed to load QR code image')
              URL.revokeObjectURL(svgUrl)
            }
            img.src = svgUrl
          } catch (saveError) {
            console.error('❌ Error saving ticket image:', saveError)
          }
        }, 1500) // Wait 1.5 seconds for ticket to render
      } else {
        alert('Payment verification failed. Please contact support.')
      }
    } catch (error) {
      console.error('Ticket payment verification error:', error)
      
      // Check for CORS errors specifically
      if (error.message && (error.message.includes('CORS') || error.message.includes('Failed to fetch') || error.name === 'TypeError')) {
        alert('CORS Error: The backend server is not allowing requests from this origin.\n\nPlease ensure your backend server has CORS configured to allow requests from http://localhost:5173')
      } else {
        alert(`An error occurred during payment verification. Please check your connection and ensure the backend server is running at http://127.0.0.1:8000\n\nError: ${error.message}`)
      }
    }
  }

  // If ticket is shown, render it
  if (showTicket && ticketData) {
    return (
      <div className="App">
        <header className="header">
          <nav className="navbar">
            <div className="logo">
              <h1>EventLog</h1>
            </div>
            <button 
              className="back-to-company-btn"
              onClick={() => {
                setShowTicket(false)
                setTicketData(null)
                if (showEventDetails) {
                  setShowEventDetails(true)
                }
              }}
            >
              ← Back to Event
            </button>
          </nav>
        </header>

        <div className="ticket-page" style={{ 
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          minHeight: '100vh',
          padding: '40px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div className="container" style={{ maxWidth: '480px', width: '100%' }}>
            <div className="ticket-container" style={{
              background: '#ffffff',
              borderRadius: '24px',
              boxShadow: '0 25px 80px rgba(0, 0, 0, 0.5)',
              overflow: 'hidden',
              position: 'relative',
              border: '1px solid #e5e7eb'
            }}>
              {/* Premium Header with Gradient */}
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                padding: '24px 30px',
                position: 'relative',
                overflow: 'hidden'
              }}>
                {/* Decorative circles */}
                <div style={{
                  position: 'absolute',
                  top: '-40px',
                  right: '-40px',
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.1)',
                  filter: 'blur(20px)'
                }}></div>
                <div style={{
                  position: 'absolute',
                  bottom: '-30px',
                  left: '-30px',
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.08)',
                  filter: 'blur(15px)'
              }}></div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  position: 'relative',
                  zIndex: 1
                }}>
                  <div style={{
                    fontSize: '28px',
                    fontWeight: '800',
                    color: 'white',
                    letterSpacing: '-0.5px',
                    textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                  }}>
                    EventLog
                  </div>
                  <div style={{
                    background: 'rgba(255, 255, 255, 0.25)',
                    backdropFilter: 'blur(10px)',
                    color: 'white',
                    padding: '8px 16px',
                    borderRadius: '30px',
                    fontSize: '13px',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    border: '1.5px solid rgba(255, 255, 255, 0.3)',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                  }}>
                    <span style={{ fontSize: '16px' }}>✓</span> PAID
                  </div>
                </div>
              </div>

              <div className="ticket-id-card" style={{ padding: '32px 30px' }}>
                {/* Attendee Name & Event */}
                <div style={{ marginBottom: '28px' }}>
                  <div style={{
                    fontSize: '32px',
                    fontWeight: '800',
                    color: '#111827',
                    marginBottom: '8px',
                    letterSpacing: '-0.8px',
                    lineHeight: '1.2',
                    wordBreak: 'break-word'
                  }}>
                    {ticketData.name}
                  </div>
                  <div style={{
                    fontSize: '22px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    fontWeight: '800',
                    marginBottom: '12px',
                    lineHeight: '1.3',
                    wordBreak: 'break-word',
                    letterSpacing: '-0.4px'
                  }}>
                    {ticketData.eventName}
                  </div>
                  
                  {/* Email Display */}
                  {ticketData.email && (
                  <div style={{
                      fontSize: '14px',
                      color: '#6b7280',
                      marginBottom: '0',
                    display: 'flex',
                    alignItems: 'center',
                      gap: '8px',
                      padding: '10px 14px',
                      background: '#f9fafb',
                      borderRadius: '10px',
                      border: '1px solid #e5e7eb',
                      width: 'fit-content'
                    }}>
                      <span style={{ fontSize: '16px' }}>✉️</span>
                      <span style={{ fontWeight: '600' }}>{ticketData.email}</span>
                  </div>
                  )}
                </div>

                {/* Event Details Grid */}
                <div style={{ 
                  display: 'grid',
                  gridTemplateColumns: '1fr',
                  gap: '12px',
                  marginBottom: '24px'
                }}>
                  {/* Date & Time Card */}
                  {ticketData.eventDate && (
                    <div style={{
                      background: '#ffffff',
                      border: '2px solid #e5e7eb',
                      borderRadius: '16px',
                      padding: '18px 20px',
                  display: 'flex', 
                      alignItems: 'center',
                      gap: '14px',
                      transition: 'all 0.2s',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
                    }}>
                  <div style={{ 
                        width: '48px',
                        height: '48px',
                        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                        borderRadius: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '24px',
                        flexShrink: 0,
                        boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                      }}>
                        📅
                      </div>
                      <div style={{ flex: 1 }}>
                    <div style={{
                          fontSize: '11px',
                          color: '#9ca3af',
                          fontWeight: '600',
                          textTransform: 'uppercase',
                          letterSpacing: '0.8px',
                          marginBottom: '4px'
                        }}>
                          Event Date & Time
                        </div>
                        <div style={{
                          fontSize: '16px',
                          color: '#111827',
                      fontWeight: '700',
                          letterSpacing: '-0.2px'
                        }}>
                          {new Date(ticketData.eventDate).toLocaleDateString('en-US', { 
                            weekday: 'short',
                            day: 'numeric', 
                            month: 'short', 
                            year: 'numeric' 
                          })}
                          {ticketData.eventTime && ` • ${ticketData.eventTime}`}
                    </div>
                      </div>
                    </div>
                  )}

                  {/* Location Card */}
                  {ticketData.eventLocation && (
                    <div style={{
                      background: '#ffffff',
                      border: '2px solid #e5e7eb',
                      borderRadius: '16px',
                      padding: '18px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      transition: 'all 0.2s',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
                    }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                        borderRadius: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '24px',
                        flexShrink: 0,
                        boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
                      }}>
                        📍
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{
                          fontSize: '11px',
                          color: '#9ca3af',
                      fontWeight: '600',
                          textTransform: 'uppercase',
                          letterSpacing: '0.8px',
                          marginBottom: '4px'
                        }}>
                          Venue Location
                        </div>
                        <div style={{
                          fontSize: '15px',
                          color: '#111827',
                          fontWeight: '700',
                      lineHeight: '1.4',
                          letterSpacing: '-0.2px'
                    }}>
                          {ticketData.eventLocation}
                    </div>
                      </div>
                    </div>
                  )}
                    
                  {/* Ticket Type & Quantity Row */}
                    <div style={{
                      display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '12px'
                  }}>
                    <div style={{
                      background: '#ffffff',
                      border: '2px solid #e5e7eb',
                      borderRadius: '16px',
                      padding: '18px',
                      transition: 'all 0.2s',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
                    }}>
                      <div style={{
                        fontSize: '11px',
                        color: '#9ca3af',
                        fontWeight: '600',
                        textTransform: 'uppercase',
                        letterSpacing: '0.8px',
                        marginBottom: '8px'
                      }}>
                        🎫 Ticket Type
                      </div>
                      <div style={{
                        fontSize: '18px',
                        color: '#111827',
                        fontWeight: '800',
                        textTransform: 'capitalize',
                        letterSpacing: '-0.3px'
                      }}>
                        {ticketData.ticketType}
                      </div>
                    </div>
                    <div style={{
                      background: '#ffffff',
                      border: '2px solid #e5e7eb',
                      borderRadius: '16px',
                      padding: '18px',
                      transition: 'all 0.2s',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
                    }}>
                          <div style={{
                            fontSize: '11px',
                        color: '#9ca3af',
                            fontWeight: '600',
                            textTransform: 'uppercase',
                        letterSpacing: '0.8px',
                        marginBottom: '8px'
                      }}>
                        🔢 Quantity
                      </div>
                          <div style={{
                        fontSize: '18px',
                        color: '#111827',
                        fontWeight: '800',
                        letterSpacing: '-0.3px'
                      }}>
                        {ticketData.quantity}
                          </div>
                    </div>
                  </div>

                  {/* Price Card */}
                  {ticketData.totalPrice && (
                    <div style={{
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      borderRadius: '16px',
                      padding: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)'
                    }}>
                      <div>
                      <div style={{
                        fontSize: '11px',
                          color: 'rgba(255, 255, 255, 0.85)',
                        fontWeight: '600',
                        textTransform: 'uppercase',
                          letterSpacing: '0.8px',
                          marginBottom: '6px'
                        }}>
                          💰 Amount Paid
                        </div>
                      <div style={{
                          fontSize: '32px',
                          color: 'white',
                          fontWeight: '900',
                          letterSpacing: '-1px',
                          textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                        }}>
                          ${ticketData.totalPrice.toFixed(2)}
                      </div>
                    </div>
                    <div style={{
                        background: 'rgba(255, 255, 255, 0.25)',
                        backdropFilter: 'blur(10px)',
                        color: 'white',
                        padding: '10px 16px',
                        borderRadius: '12px',
                        fontSize: '13px',
                        fontWeight: '700',
                        border: '1.5px solid rgba(255, 255, 255, 0.3)',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                      }}>
                        PAID ✓
                    </div>
                    </div>
                  )}
                  </div>

                
                {/* QR Code Section */}
                  <div style={{
                  background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
                  borderRadius: '20px',
                  padding: '28px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  marginBottom: '24px',
                  border: '2px dashed #d1d5db'
                  }}>
                    <div style={{
                      background: 'white',
                    padding: '20px',
                    borderRadius: '20px',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                    border: '3px solid #e5e7eb',
                    marginBottom: '16px'
                    }}>
                      <QRCodeSVG 
                      value={ticketData.orderId}
                      size={200}
                        level="H"
                      includeMargin={false}
                      style={{
                        display: 'block'
                      }}
                      />
                    </div>
                    <div style={{
                    fontSize: '14px',
                    color: '#111827',
                    fontWeight: '700',
                      textAlign: 'center',
                    marginBottom: '12px',
                      letterSpacing: '0.3px'
                    }}>
                    🎫 Scan for Entry
                    </div>
                  <div style={{
                    background: '#ffffff',
                    padding: '12px 20px',
                    borderRadius: '12px',
                    border: '2px solid #e5e7eb',
                    marginBottom: '8px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)'
                  }}>
                    <div style={{
                      fontSize: '10px',
                      color: '#9ca3af',
                      fontWeight: '600',
                      textTransform: 'uppercase',
                      letterSpacing: '0.8px',
                      marginBottom: '4px',
                      textAlign: 'center'
                    }}>
                      Order ID
                    </div>
                    <div style={{
                      fontSize: '15px',
                      color: '#111827',
                      fontFamily: 'monospace',
                      fontWeight: '700',
                      letterSpacing: '1px',
                      textAlign: 'center'
                    }}>
                      {ticketData.orderId.slice(-12).toUpperCase()}
                    </div>
                  </div>
                  <div style={{
                    fontSize: '11px',
                    color: '#9ca3af',
                    textAlign: 'center',
                    fontWeight: '500'
                  }}>
                    Manual Entry Available
                  </div>
                </div>

                {/* Footer */}
                <div style={{
                  display: 'flex',
                  gap: '12px',
                  paddingTop: '20px',
                  borderTop: '2px solid #f0f0f0'
                }}>
                  <button 
                    onClick={() => {
                      // Get the QR code SVG element
                      const qrSvg = document.querySelector('.ticket-id-card svg')
                      if (!qrSvg) {
                        alert('QR code not found. Please try again.')
                        return
                      }

                      // Convert SVG to image
                      const svgData = new XMLSerializer().serializeToString(qrSvg)
                      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
                      const svgUrl = URL.createObjectURL(svgBlob)

                      // Create canvas to combine ticket info with QR code
                      const canvas = document.createElement('canvas')
                      const ctx = canvas.getContext('2d')
                      canvas.width = 900
                      canvas.height = 500

                      // Draw background
                      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
                      gradient.addColorStop(0, '#667eea')
                      gradient.addColorStop(1, '#764ba2')
                      ctx.fillStyle = gradient
                      ctx.fillRect(0, 0, canvas.width, canvas.height)

                      // Draw white ticket card
                      const cardX = 50
                      const cardY = 50
                      const cardWidth = canvas.width - 100
                      const cardHeight = canvas.height - 100

                      // Draw card shadow
                      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
                      ctx.fillRect(cardX + 5, cardY + 5, cardWidth, cardHeight)
                      
                      // Draw card with rounded corners
                      ctx.fillStyle = '#ffffff'
                      ctx.beginPath()
                      const radius = 20
                      ctx.moveTo(cardX + radius, cardY)
                      ctx.lineTo(cardX + cardWidth - radius, cardY)
                      ctx.quadraticCurveTo(cardX + cardWidth, cardY, cardX + cardWidth, cardY + radius)
                      ctx.lineTo(cardX + cardWidth, cardY + cardHeight - radius)
                      ctx.quadraticCurveTo(cardX + cardWidth, cardY + cardHeight, cardX + cardWidth - radius, cardY + cardHeight)
                      ctx.lineTo(cardX + radius, cardY + cardHeight)
                      ctx.quadraticCurveTo(cardX, cardY + cardHeight, cardX, cardY + cardHeight - radius)
                      ctx.lineTo(cardX, cardY + radius)
                      ctx.quadraticCurveTo(cardX, cardY, cardX + radius, cardY)
                      ctx.closePath()
                      ctx.fill()

                      // Draw top border
                      const borderGradient = ctx.createLinearGradient(cardX, cardY, cardX + cardWidth, cardY)
                      borderGradient.addColorStop(0, '#667eea')
                      borderGradient.addColorStop(0.5, '#764ba2')
                      borderGradient.addColorStop(1, '#f093fb')
                      ctx.fillStyle = borderGradient
                      ctx.fillRect(cardX, cardY, cardWidth, 6)

                      // Draw text
                      ctx.fillStyle = '#1a1a1a'
                      ctx.font = 'bold 32px Arial'
                      ctx.fillText(ticketData.name, cardX + 30, cardY + 60)

                      ctx.fillStyle = '#667eea'
                      ctx.font = '600 20px Arial'
                      ctx.fillText(ticketData.eventName, cardX + 30, cardY + 95)

                      ctx.fillStyle = '#888'
                      ctx.font = '500 14px Arial'
                      ctx.fillText('Type:', cardX + 30, cardY + 140)
                      ctx.fillStyle = '#1a1a1a'
                      ctx.font = '600 14px Arial'
                      ctx.fillText(ticketData.ticketType, cardX + 100, cardY + 140)

                      if (ticketData.eventDate) {
                        ctx.fillStyle = '#888'
                        ctx.font = '500 14px Arial'
                        ctx.fillText('Date:', cardX + 30, cardY + 170)
                        ctx.fillStyle = '#1a1a1a'
                        ctx.font = '600 14px Arial'
                        ctx.fillText(new Date(ticketData.eventDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), cardX + 100, cardY + 170)
                      }

                      ctx.fillStyle = '#888'
                      ctx.font = '500 14px Arial'
                      ctx.fillText('Qty:', cardX + 30, cardY + 200)
                      ctx.fillStyle = '#1a1a1a'
                      ctx.font = '600 14px Arial'
                      ctx.fillText(`${ticketData.quantity} ${ticketData.quantity === 1 ? 'ticket' : 'tickets'}`, cardX + 100, cardY + 200)

                      ctx.fillStyle = '#999'
                      ctx.font = '11px monospace'
                      ctx.fillText(`ID: ${ticketData.orderId.slice(-8).toUpperCase()}`, cardX + 30, cardY + 240)

                      // Draw QR code
                      const img = new Image()
                      img.onload = () => {
                        ctx.drawImage(img, cardX + cardWidth - 200, cardY + 60, 150, 150)
                        
                        // Download
                        canvas.toBlob((blob) => {
                          if (blob) {
                            const url = URL.createObjectURL(blob)
                            const link = document.createElement('a')
                            link.href = url
                            link.download = `ticket-${ticketData.orderId.slice(-8)}.png`
                            document.body.appendChild(link)
                            link.click()
                            document.body.removeChild(link)
                            URL.revokeObjectURL(url)
                            URL.revokeObjectURL(svgUrl)
                          }
                        }, 'image/png')
                      }
                      img.src = svgUrl
                    }}
                    style={{
                      flex: 1,
                      padding: '12px 24px',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '10px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
                    }}
                    onMouseOver={(e) => {
                      e.target.style.transform = 'translateY(-2px)'
                      e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)'
                    }}
                    onMouseOut={(e) => {
                      e.target.style.transform = 'translateY(0)'
                      e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)'
                    }}
                  >
                    ⬇️ Download Ticket
                  </button>
                  <button 
                    onClick={() => {
                      setShowTicket(false)
                      setTicketData(null)
                      if (showEventDetails) {
                        setShowEventDetails(true)
                      }
                    }}
                    style={{
                      flex: 1,
                      padding: '12px 24px',
                      background: '#f5f5f5',
                      color: '#666',
                      border: 'none',
                      borderRadius: '10px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'background 0.2s'
                    }}
                    onMouseOver={(e) => e.target.style.background = '#e0e0e0'}
                    onMouseOut={(e) => e.target.style.background = '#f5f5f5'}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer className="footer">
          <div className="container">
            <p>&copy; 2024 EventLog. All rights reserved. Designed for Institutions & Firms.</p>
          </div>
        </footer>
      </div>
    )
  }

  // If booking page is shown, render it
  if (showBookingPage && selectedTicket && createdEvent) {
    return (
      <div className="App">
        <header className="header">
          <nav className="navbar">
            <div className="logo">
              <h1>EventLog</h1>
            </div>
            <button 
              className="back-btn"
              onClick={() => setShowBookingPage(false)}
            >
              ← Back to Event
            </button>
          </nav>
        </header>

        <div className="booking-page">
          <div className="container">
            <div className="booking-header">
              <h1>Book Your Tickets</h1>
              <p className="booking-subtitle">Complete your booking for {createdEvent.eventName}</p>
            </div>

            <div className="booking-content">
              {/* Event Summary */}
              <div className="booking-summary-card">
                <h2>Event Summary</h2>
                <div className="event-summary-info">
                  <div className="summary-item">
                    <span className="summary-label">Event:</span>
                    <span className="summary-value">{createdEvent.eventName}</span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Date:</span>
                    <span className="summary-value">
                      {new Date(createdEvent.startDate).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Time:</span>
                    <span className="summary-value">{createdEvent.startTime} - {createdEvent.endTime}</span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Location:</span>
                    <span className="summary-value">{createdEvent.location}</span>
                  </div>
                </div>
              </div>

              {/* Ticket Selection Form */}
              <div className="booking-form-card">
                <h2>Booking Information</h2>
                <form className="booking-form" onSubmit={async (e) => {
                  e.preventDefault()
                  const totalPrice = selectedTicket.price * ticketQuantity
                  
                  // Convert USD to INR and then to paise (smallest currency unit)
                  // Assuming 1 USD = 83 INR (you can adjust this conversion rate)
                  const amountInPaise = Math.round(totalPrice * 83 * 100)
                  
                  try {
                    // Get authentication token
                    const token = localStorage.getItem('eventlog_auth_token')
                    
                    // Prepare request headers
                    const headers = {
                      'Content-Type': 'application/json',
                    }
                    
                    // Add authorization token if available
                    if (token) {
                      headers['Authorization'] = `Token ${token}`
                    }
                    
                    // Create payment order (works for both logged-in and guest users)
                    const orderPayload = {
                      amount: amountInPaise,
                      guest_name: bookingName,
                      guest_email: bookingEmail,
                      guest_phone: bookingPhone
                    }
                    
                    console.log('📝 Creating order with guest info:', orderPayload)
                    
                    const response = await fetch('http://127.0.0.1:8000/api/payments/create-ticket-order/', {
                      method: 'POST',
                      headers: headers,
                      body: JSON.stringify(orderPayload)
                    })
                    
                    if (!response.ok) {
                      if (response.status === 401) {
                        throw new Error('Unauthorized: Please make sure you are logged in.')
                      }
                      let errorMessage = `Payment order creation failed: ${response.statusText}`
                      try {
                        const errorData = await response.json()
                        if (errorData.message) {
                          errorMessage = errorData.message
                        } else if (errorData.error) {
                          errorMessage = errorData.error
                        }
                      } catch (parseError) {
                        // If JSON parsing fails, use status text
                      }
                      throw new Error(errorMessage)
                    }
                    
                    const paymentData = await response.json()
                    
                    if (paymentData.order_id) {
                      // Order created successfully - initialize Razorpay payment
                      console.log('Ticket order created:', paymentData)
                      
                      // Prepare booking data for after payment verification
                      const bookingData = {
                        name: bookingName,
                        email: bookingEmail,
                        phone: bookingPhone,
                        eventName: createdEvent?.eventName || 'Event',
                        ticketType: selectedTicket.name,
                        quantity: ticketQuantity,
                        totalPrice: totalPrice,
                        isGuest: !token || token.trim() === '', // Mark as guest if no auth token
                        guest_name: bookingName,
                        guest_email: bookingEmail,
                        guest_phone: bookingPhone
                      }
                      
                      // Initialize Razorpay payment
                      const options = {
                        key: paymentData.key, // Razorpay key from backend
                        amount: paymentData.amount, // Amount in paise
                        currency: paymentData.currency || 'INR',
                        name: 'EventLog',
                        description: `Payment for ${selectedTicket.name} - ${createdEvent?.eventName || 'Event'}`,
                        order_id: paymentData.order_id,
                        handler: async function (response) {
                          // Payment successful - verify payment
                          await handleTicketPaymentVerification(
                            response.razorpay_order_id,
                            response.razorpay_payment_id,
                            response.razorpay_signature,
                            bookingData
                          )
                        },
                        prefill: {
                          name: bookingName,
                          email: bookingEmail,
                          contact: bookingPhone
                        },
                        theme: {
                          color: '#6366f1'
                        },
                        modal: {
                          ondismiss: function() {
                            // User closed the payment modal
                            alert('Payment cancelled. Your booking was not completed.')
                          }
                        }
                      }
                      
                      // Open Razorpay payment modal
                      const razorpay = new window.Razorpay(options)
                      razorpay.on('payment.failed', function (response) {
                        console.error('Payment failed:', response.error)
                        alert(`Payment failed: ${response.error.description || 'Unknown error'}\n\nYour booking was not completed. Please try again.`)
                      })
                      
                      razorpay.open()
                    } else {
                      alert('Order creation failed. Please try again.')
                    }
                  } catch (error) {
                    console.error('Error creating payment order:', error)
                    alert(`Failed to create payment order. Please try again.\n\nError: ${error.message}`)
                  }
                }}>
                  <div className="booking-personal-info">
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '1rem'
                    }}>
                    <h3>Personal Information</h3>
                      {!localStorage.getItem('eventlog_auth_token') ? (
                        <span style={{
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          color: 'white',
                          padding: '0.5rem 1rem',
                          borderRadius: '20px',
                          fontSize: '0.85rem',
                          fontWeight: '600',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}>
                          🎫 Guest Checkout
                        </span>
                      ) : (
                        <span style={{
                          background: '#10b981',
                          color: 'white',
                          padding: '0.5rem 1rem',
                          borderRadius: '20px',
                          fontSize: '0.85rem',
                          fontWeight: '600',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}>
                          ✓ Logged In
                        </span>
                      )}
                    </div>
                    {!localStorage.getItem('eventlog_auth_token') && (
                      <div style={{
                        background: '#eff6ff',
                        border: '1px solid #bfdbfe',
                        borderRadius: '8px',
                        padding: '0.75rem',
                        marginBottom: '1rem',
                        fontSize: '0.875rem',
                        color: '#1e40af'
                      }}>
                        <strong>💡 Guest Checkout:</strong> No registration required! Your ticket will be sent to the email you provide.
                      </div>
                    )}
                    <div className="form-group">
                      <label htmlFor="bookingName">Full Name *</label>
                      <input
                        type="text"
                        id="bookingName"
                        name="bookingName"
                        placeholder="Enter your full name"
                        value={bookingName}
                        required
                        className="booking-input"
                        onChange={(e) => setBookingName(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="bookingEmail">Email Address *</label>
                      <input
                        type="email"
                        id="bookingEmail"
                        name="bookingEmail"
                        placeholder="Enter your email address"
                        value={bookingEmail}
                        required
                        className="booking-input"
                        onChange={(e) => setBookingEmail(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="bookingPhone">Phone Number *</label>
                      <input
                        type="tel"
                        id="bookingPhone"
                        name="bookingPhone"
                        placeholder="e.g., +91 9876543210"
                        value={bookingPhone}
                        required
                        className="booking-input"
                        onChange={(e) => setBookingPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="ticket-type-display">
                    <div className="ticket-type-header">
                      <h3>{selectedTicket.name}</h3>
                      <div className="ticket-type-price">${selectedTicket.price.toFixed(2)} per ticket</div>
                    </div>
                    <div className="ticket-availability">
                      <span>Available: {selectedTicket.quantity} tickets</span>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="numberOfTickets">Number of Tickets *</label>
                    <input
                      type="number"
                      id="numberOfTickets"
                      name="numberOfTickets"
                      min="1"
                      max={selectedTicket.quantity}
                      value={ticketQuantity}
                      required
                      className="ticket-quantity-input"
                      onChange={(e) => {
                        const quantity = Math.max(1, Math.min(selectedTicket.quantity, parseInt(e.target.value) || 1))
                        setTicketQuantity(quantity)
                      }}
                    />
                    <p className="input-hint">Select the number of tickets you want to book (max: {selectedTicket.quantity})</p>
                  </div>

                  <div className="booking-total">
                    <div className="total-line">
                      <span className="total-label">Price per ticket:</span>
                      <span className="total-value">${selectedTicket.price.toFixed(2)}</span>
                    </div>
                    <div className="total-line">
                      <span className="total-label">Number of tickets:</span>
                      <span className="total-value">{ticketQuantity}</span>
                    </div>
                    <div className="total-line total-final">
                      <span className="total-label">Total Price:</span>
                      <span className="total-value">${(selectedTicket.price * ticketQuantity).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="form-actions">
                    <button 
                      type="button" 
                      className="cancel-btn"
                      onClick={() => setShowBookingPage(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="confirm-booking-btn">
                      Confirm Booking
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        <footer className="footer">
          <div className="container">
            <p>&copy; 2024 EventLog. All rights reserved. Designed for Institutions & Firms.</p>
          </div>
        </footer>
      </div>
    )
  }

  // If event details page is shown, render it
  if (showEventDetails && createdEvent) {
    return (
      <div className="App">
        <header className="header">
          <nav className="navbar">
            <div className="logo">
              <h1>EventLog</h1>
              {isPublicView && (
                <span style={{
                  marginLeft: '1rem',
                  padding: '0.375rem 1rem',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  letterSpacing: '0.5px'
                }}>
                  🌐 PUBLIC EVENT
                </span>
              )}
            </div>
            {!isPublicView && (
            <button 
              className="back-to-company-btn"
              onClick={() => {
                setShowEventDetails(false)
              }}
            >
              ← Back to Company Page
            </button>
            )}
          </nav>
        </header>

        <div className="event-details-page">
          <div className="container">
            {/* Event Hero Section */}
            <section 
              className="event-hero"
              style={{
                backgroundImage: `linear-gradient(135deg, rgba(99, 102, 241, 0.85), rgba(139, 92, 246, 0.85)), url(${createdEvent.eventImage || crowdImage})`
              }}
            >
              <div className="hero-content">
                <span className="event-tag">{createdEvent.eventType.charAt(0).toUpperCase() + createdEvent.eventType.slice(1)}</span>
                <h1>{createdEvent.eventName}</h1>
                <p>{createdEvent.description}</p>
                
                {/* Hosted By Organization */}
                {(createdEvent.companyName || companyName) && (
                  <div style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    borderRadius: '12px',
                    padding: '12px 18px',
                    marginBottom: '16px',
                    display: 'inline-block'
                  }}>
                    <div style={{
                      fontSize: '11px',
                      opacity: 0.9,
                      marginBottom: '4px',
                      fontWeight: '600',
                      letterSpacing: '0.5px',
                      textTransform: 'uppercase'
                    }}>
                      Hosted By
                    </div>
                    <div style={{
                      fontSize: '18px',
                      fontWeight: '700',
                      letterSpacing: '-0.3px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <span style={{ fontSize: '20px' }}>🏢</span>
                      {createdEvent.companyName || companyName}
                    </div>
                  </div>
                )}
                
                <div className="hero-meta">
                  <div>📍 {createdEvent.location}</div>
                  <div>🕒 {new Date(createdEvent.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • {createdEvent.startTime}</div>
                </div>
                
                {/* Share Event Button - Only show for organizers, not public viewers */}
                {!isPublicView && (
                  <div style={{ marginTop: '1.5rem' }}>
                    <button
                      onClick={() => {
                        // Create shareable event data
                        const eventData = {
                          eventName: createdEvent.eventName,
                          description: createdEvent.description,
                          location: createdEvent.location,
                          startDate: createdEvent.startDate,
                          endDate: createdEvent.endDate,
                          startTime: createdEvent.startTime,
                          endTime: createdEvent.endTime,
                          eventType: createdEvent.eventType,
                          eventImage: createdEvent.eventImage,
                          celebrityPhoto: createdEvent.celebrityPhoto,
                          programLeadName: createdEvent.programLeadName,
                          programLeadTitle: createdEvent.programLeadTitle,
                          programLeadBio: createdEvent.programLeadBio,
                          tickets: createdEvent.tickets || createdEvent.ticketPackages || [],
                          companyName: createdEvent.companyName || companyName || 'EventLog',
                          packageName: createdEvent.packageName || selectedPackage?.name || 'Basic',
                          packageType: createdEvent.packageType || selectedPackage?.name?.toLowerCase() || 'basic'
                        }
                        
                        // Encode event data
                        const encodedData = btoa(JSON.stringify(eventData))
                        
                        // Create shareable URL
                        const url = `${window.location.origin}${window.location.pathname}?event=${encodedData}`
                        
                        // Set share URL and show modal
                        setShareUrl(url)
                        setShowShareModal(true)
                      }}
                      style={{
                        background: 'rgba(255, 255, 255, 0.95)',
                        color: '#667eea',
                        border: '2px solid rgba(255, 255, 255, 0.3)',
                        padding: '0.875rem 2rem',
                        borderRadius: '12px',
                        fontSize: '1rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.2)',
                        transition: 'all 0.3s ease',
                        backdropFilter: 'blur(10px)'
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.transform = 'translateY(-3px) scale(1.05)'
                        e.currentTarget.style.boxShadow = '0 12px 30px rgba(0, 0, 0, 0.3)'
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 1)'
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = 'translateY(0) scale(1)'
                        e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.2)'
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.95)'
                      }}
                    >
                      <span style={{ fontSize: '1.25rem' }}>🔗</span>
                      <span>Share Event to Public</span>
                    </button>
                    <p style={{
                      marginTop: '0.75rem',
                      fontSize: '0.875rem',
                      opacity: 0.95,
                      fontWeight: '500'
                    }}>
                      💡 Anyone with the link can buy tickets (no login required)
                    </p>
                  </div>
                )}
              </div>
              <div className="hero-image">
                <img src={createdEvent.eventImage || showImage} alt="Event Image" />
              </div>
            </section>

            <div className="event-details-content">

              {/* Event Info Cards */}
              <div className="event-info-cards">
                <div className="event-info-card">
                  <div className="info-icon">📍</div>
                  <div className="info-content">
                    <h3>Location</h3>
                    <p>{createdEvent.location}</p>
                  </div>
                </div>
                <div className="event-info-card">
                  <div className="info-icon">🕐</div>
                  <div className="info-content">
                    <h3>Time</h3>
                    <p>{createdEvent.startTime} - {createdEvent.endTime}</p>
                    <p className="info-date">{new Date(createdEvent.startDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    {createdEvent.startDate !== createdEvent.endDate && (
                      <p className="info-date">to {new Date(createdEvent.endDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Program Leader / Celebrity Section */}
              <div className="event-section">
                <h2 className="section-title-icon">⭐ Who is Leading the Event</h2>
                <div className="celebrity-section">
                  <div className="celebrity-card">
                    {createdEvent.celebrityPhoto ? (
                      <div className="celebrity-photo">
                        <img 
                          src={createdEvent.celebrityPhoto} 
                          alt={createdEvent.programLeadName || "Program Leader / Celebrity"} 
                        />
                      </div>
                    ) : (
                      <div className="celebrity-icon">👤</div>
                    )}
                    <div className="celebrity-info">
                      <h3>
                        {createdEvent.programLeadName 
                          ? createdEvent.programLeadName 
                          : 'Program Leader / Celebrity'}
                      </h3>
                      {createdEvent.programLeadName ? (
                        <>
                          <p className="celebrity-name-highlight">
                            We are honored to have <strong>{createdEvent.programLeadName}</strong> as our program leader for this event.
                          </p>
                          <p>This event features an exciting lineup of speakers and performers that will make this an unforgettable experience.</p>
                          <div className="celebrity-highlight">
                            Join us for an exclusive event featuring industry-leading personalities and thought leaders.
                          </div>
                        </>
                      ) : (
                        <>
                          <p>Our special guest and program leader will be announced soon. This event features an exciting lineup of speakers and performers that will make this an unforgettable experience.</p>
                          <div className="celebrity-highlight">
                            Join us for an exclusive event featuring industry-leading personalities and thought leaders.
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Ticket Packages */}
              <div className="event-section">
                <h2 className="section-title-icon">🎫 Ticket Packages</h2>
                <div className="tickets-display">
                  {createdEvent.tickets && createdEvent.tickets.length > 0 ? (
                    createdEvent.tickets.map((ticket, index) => (
                      <div key={index} className="ticket-display-card">
                        <div className="ticket-header">
                          <h3>{ticket.name}</h3>
                          <div className="ticket-price">${ticket.price.toFixed(2)}</div>
                        </div>
                        <div className="ticket-details">
                          <div className="ticket-quantity">
                            <span className="quantity-label">Available:</span>
                            <span 
                              className="quantity-value" 
                              style={{
                                color: ticket.quantity === 0 ? '#ef4444' : ticket.quantity <= 5 ? '#f59e0b' : '#10b981',
                                fontWeight: ticket.quantity === 0 ? '700' : '600',
                                fontSize: ticket.quantity === 0 ? '0.95rem' : '1rem'
                              }}
                            >
                              {ticket.quantity === 0 ? '🔴 SOLD OUT' : ticket.quantity <= 5 ? `⚠️ ${ticket.quantity} tickets (Low Stock!)` : `${ticket.quantity} tickets`}
                            </span>
                          </div>
                          <button 
                            className="book-ticket-btn"
                            onClick={() => {
                              if (ticket.quantity > 0) {
                                setSelectedTicket({ ...ticket, index })
                                setTicketQuantity(1)
                                setBookingName('')
                                setBookingEmail('')
                                setBookingPhone('')
                                setShowBookingPage(true)
                              } else {
                                alert('⚠️ This ticket type is sold out!')
                              }
                            }}
                            disabled={ticket.quantity === 0}
                            style={{
                              opacity: ticket.quantity === 0 ? 0.5 : 1,
                              cursor: ticket.quantity === 0 ? 'not-allowed' : 'pointer',
                              background: ticket.quantity === 0 ? '#9ca3af' : ''
                            }}
                          >
                            {ticket.quantity === 0 ? '❌ Sold Out' : '✅ Book Now'}
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="no-tickets">No tickets available for this event.</p>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Share Modal */}
        {showShareModal && (
          <div 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.75)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10000,
              backdropFilter: 'blur(5px)',
              padding: '20px'
            }}
            onClick={() => setShowShareModal(false)}
          >
            <div 
              style={{
                background: 'white',
                borderRadius: '20px',
                maxWidth: '550px',
                width: '100%',
                maxHeight: '90vh',
                overflow: 'auto',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '2rem',
                borderRadius: '20px 20px 0 0'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.75rem', fontWeight: '700' }}>🔗 Share Event</h2>
                    <p style={{ margin: '0.5rem 0 0 0', opacity: 0.95, fontSize: '0.95rem' }}>
                      Share "{createdEvent.eventName}" with the world!
                    </p>
                  </div>
                  <button
                    onClick={() => setShowShareModal(false)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.2)',
                      border: 'none',
                      color: 'white',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      fontSize: '1.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)'}
                    onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
                  >
                    ×
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div style={{ padding: '2rem' }}>
                {/* Link Display */}
                <div style={{
                  background: '#f9fafb',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  padding: '1rem',
                  marginBottom: '1.5rem'
                }}>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    color: '#6b7280',
                    marginBottom: '0.5rem'
                  }}>
                    📎 Event Link
                  </label>
                  <div style={{
                    display: 'flex',
                    gap: '0.5rem',
                    alignItems: 'center'
                  }}>
                    <input
                      type="text"
                      value={shareUrl}
                      readOnly
                      style={{
                        flex: 1,
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '0.875rem',
                        fontFamily: 'monospace',
                        background: 'white'
                      }}
                      onClick={(e) => e.target.select()}
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(shareUrl)
                        alert('✅ Link copied to clipboard!')
                      }}
                      style={{
                        background: '#667eea',
                        color: 'white',
                        border: 'none',
                        padding: '0.75rem 1.25rem',
                        borderRadius: '8px',
                        fontSize: '0.875rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      📋 Copy
                    </button>
                  </div>
                </div>

                {/* Info Banner */}
                <div style={{
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  borderRadius: '12px',
                  padding: '1rem',
                  marginBottom: '1.5rem'
                }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '1.5rem' }}>💡</span>
                    <div>
                      <strong style={{ color: '#1e40af', display: 'block', marginBottom: '0.25rem' }}>
                        Public Ticket Sales Enabled
                      </strong>
                      <p style={{ margin: 0, fontSize: '0.875rem', color: '#1e40af' }}>
                        Anyone with this link can:
                      </p>
                      <ul style={{ margin: '0.5rem 0 0 0', paddingLeft: '1.25rem', fontSize: '0.875rem', color: '#1e40af' }}>
                        <li>View complete event details</li>
                        <li>Buy tickets instantly (no login required)</li>
                        <li>Use guest checkout with email & phone</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Social Sharing Options */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '1rem'
                  }}>
                    📱 Share on Social Media
                  </label>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: '0.75rem'
                  }}>
                    {/* WhatsApp */}
                    <button
                      onClick={() => {
                        const text = `🎉 Check out ${createdEvent.eventName}!\n📍 ${createdEvent.location}\n🗓️ ${new Date(createdEvent.startDate).toLocaleDateString()}\n\nGet your tickets here:`
                        window.open(`https://wa.me/?text=${encodeURIComponent(text + '\n' + shareUrl)}`, '_blank')
                      }}
                      style={{
                        background: '#25D366',
                        color: 'white',
                        border: 'none',
                        padding: '1rem',
                        borderRadius: '12px',
                        fontSize: '0.95rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        transition: 'all 0.2s'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                      onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                      <span style={{ fontSize: '1.25rem' }}>📱</span>
                      WhatsApp
                    </button>

                    {/* Facebook */}
                    <button
                      onClick={() => {
                        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank')
                      }}
                      style={{
                        background: '#1877F2',
                        color: 'white',
                        border: 'none',
                        padding: '1rem',
                        borderRadius: '12px',
                        fontSize: '0.95rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        transition: 'all 0.2s'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                      onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                      <span style={{ fontSize: '1.25rem' }}>📘</span>
                      Facebook
                    </button>

                    {/* Twitter/X */}
                    <button
                      onClick={() => {
                        const text = `🎉 ${createdEvent.eventName}\n📍 ${createdEvent.location}\n🗓️ ${new Date(createdEvent.startDate).toLocaleDateString()}\n\nGet tickets:`
                        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`, '_blank')
                      }}
                      style={{
                        background: '#1DA1F2',
                        color: 'white',
                        border: 'none',
                        padding: '1rem',
                        borderRadius: '12px',
                        fontSize: '0.95rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        transition: 'all 0.2s'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                      onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                      <span style={{ fontSize: '1.25rem' }}>🐦</span>
                      Twitter
                    </button>

                    {/* Email */}
                    <button
                      onClick={() => {
                        const subject = `🎉 ${createdEvent.eventName} - Get Your Tickets!`
                        const body = `Hi!\n\nI'd like to invite you to ${createdEvent.eventName}!\n\n📍 Location: ${createdEvent.location}\n🗓️ Date: ${new Date(createdEvent.startDate).toLocaleDateString()}\n⏰ Time: ${createdEvent.startTime}\n\nGet your tickets here:\n${shareUrl}\n\nNo login required - guest checkout available!\n\nSee you there!`
                        window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
                      }}
                      style={{
                        background: '#EA4335',
                        color: 'white',
                        border: 'none',
                        padding: '1rem',
                        borderRadius: '12px',
                        fontSize: '0.95rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        transition: 'all 0.2s'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                      onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                      <span style={{ fontSize: '1.25rem' }}>✉️</span>
                      Email
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <footer className="footer">
          <div className="container">
            {(createdEvent.companyName || companyName) ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#667eea',
                  marginBottom: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}>
                  <span style={{ fontSize: '16px' }}>🏢</span>
                  Event by {createdEvent.companyName || companyName}
                </div>
                <p style={{ margin: 0, fontSize: '13px', color: '#6b7280' }}>
                  Powered by EventLog &copy; 2024
                </p>
              </div>
            ) : (
            <p>&copy; 2024 EventLog. All rights reserved. Designed for Institutions & Firms.</p>
            )}
          </div>
        </footer>
      </div>
    )
  }

  // If QR Code Attendance page is shown, render it
  if (showQRCodePage && attendanceQRCode) {
    return (
      <div className="App">
        <header className="header">
          <nav className="navbar">
            <div className="logo">
              <h1>EventLog</h1>
            </div>
            <button 
              className="back-to-company-btn"
              onClick={() => {
                setShowQRCodePage(false)
                setShowQRCodeAttendance(false)
              }}
            >
              ← Back to Company Page
            </button>
          </nav>
        </header>

        <div className="qr-attendance-page">
          <div className="container">
            {/* TOP */}
            <div className="HEAD">
              <h2>QR Ticket Scan</h2>
              <p>Event: {createdEvent?.eventName || 'Event'}</p>
            </div>

            {/* START BUTTON */}
            {!isScannerActive && (
              <div className="start-scan-wrapper">
                <button 
                  className="start-scan-btn" 
                  onClick={() => {
                    console.log('🎬 Opening QR Scanner...')
                    setShowNewQRScanner(true)
                  }}
                  style={{
                    background: 'linear-gradient(135deg, #4CAF50 0%, #66bb6a 100%)',
                    color: 'white',
                    padding: '1.5rem 3rem',
                    fontSize: '1.2rem',
                    fontWeight: 'bold',
                    border: 'none',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    boxShadow: '0 4px 15px rgba(76, 175, 80, 0.3)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(76, 175, 80, 0.4)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(76, 175, 80, 0.3)'
                  }}
                >
                  📹 Start QR Scanner
                </button>
                
                {/* Alternative: Upload QR Code Image */}
                <div style={{ marginTop: '20px', textAlign: 'center' }}>
                  <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '10px' }}>
                    Or upload a QR code screenshot:
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files[0]
                      if (!file) return
                      
                      console.log('📸 QR Code image uploaded:', file.name)
                      
                      try {
                        // Use html5-qrcode to scan the uploaded image
                        const html5QrCode = new Html5Qrcode("reader")
                        const qrData = await html5QrCode.scanFile(file, true)
                        console.log('🎯 QR CODE DETECTED from image!', qrData)
                        
                        // Process the QR code same as camera scan
                        alert(`QR Code Found: ${qrData}\n\nProcessing...`)
                        
                        // For now, show in console - you can add full verification here
                        console.log('Use manual entry below with this code:', qrData)
                        
                        // Auto-fill manual input
                        setTimeout(() => {
                          const input = document.getElementById('manualQRInput')
                          if (input) {
                            input.value = qrData
                            input.scrollIntoView({ behavior: 'smooth', block: 'center' })
                          }
                        }, 100)
                        
                      } catch (error) {
                        console.error('Error scanning image:', error)
                        alert('Could not detect QR code in image. Please:\n- Make sure image is clear\n- QR code is fully visible\n- Or enter Order ID manually below')
                      }
                    }}
                    style={{
                      padding: '10px',
                      border: '2px dashed #667eea',
                      borderRadius: '8px',
                      background: 'white',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  />
                  <div id="reader" style={{ display: 'none' }}></div>
                </div>
              </div>
            )}

            {/* SCANNER */}
            {isScannerActive && (
              <div className="scan-wrapper" id="scanner">
                <div className="camera-box">
                  <div id="camera"></div>
                  <div className="scan-frame"></div>
                </div>

                <div className="status">
                  <div>📸 Align QR code 15-20cm from camera</div>
                  <div style={{ fontSize: '12px', marginTop: '5px', opacity: 0.8 }}>
                    Camera not working? Use "Upload Image" or "Manual Entry" below
                  </div>
                </div>

                {scannedAttendee && (
                  <>
                    <div className="attendee-card" style={{
                      background: scannedAttendee.verified 
                        ? (scannedAttendee.status === 'ALLOWED' && scannedAttendee.scanCount === 1)
                          ? 'linear-gradient(135deg, #4CAF50, #45a049)'  // Green for first check-in
                          : 'linear-gradient(135deg, #ff9800, #f57c00)'  // Orange for duplicate
                          : '#fff',
                      color: scannedAttendee.verified ? '#fff' : '#333',
                      border: scannedAttendee.verified 
                        ? (scannedAttendee.status === 'ALLOWED' && scannedAttendee.scanCount === 1)
                          ? '3px solid #4CAF50'  // Green border for first
                          : '3px solid #ff9800'  // Orange border for duplicate
                        : '1px solid #ddd',
                      padding: '20px',
                      borderRadius: '12px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                    }}>
                      {scannedAttendee.verified && (
                        <div style={{ 
                          fontSize: '24px', 
                          fontWeight: 'bold',
                          marginBottom: '15px',
                          textAlign: 'center',
                          padding: '15px',
                          background: 'rgba(255,255,255,0.2)',
                          borderRadius: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                          alignItems: 'center'
                        }}>
                          <div style={{ fontSize: '48px' }}>
                            {scannedAttendee.scanCount === 1 ? '✅' : '⚠️'}
                          </div>
                          <div>
                            {scannedAttendee.scanCount === 1 
                              ? '✓ Welcome! First Check-in' 
                              : '⚠️ Already Checked In'}
                          </div>
                          {scannedAttendee.scanCount > 1 && scannedAttendee.firstScan && (
                            <div style={{ 
                              fontSize: '14px', 
                              fontWeight: 'normal',
                              background: 'rgba(0,0,0,0.2)',
                              padding: '6px 12px',
                              borderRadius: '6px'
                            }}>
                              First scanned: {new Date(scannedAttendee.firstScan).toLocaleString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '15px' }}>
                        <img src={scannedAttendee.photo} alt={scannedAttendee.name} style={{ width: '80px', height: '80px', borderRadius: '50%' }} />
                        <div style={{ flex: 1 }}>
                          <h4 style={{ margin: '0 0 5px 0', fontSize: '20px' }}>{scannedAttendee.name}</h4>
                          <p style={{ margin: '3px 0', opacity: 0.9 }}>{scannedAttendee.email}</p>
                        </div>
                      </div>

                      <div className="attendee-info" style={{ 
                        display: 'grid', 
                        gridTemplateColumns: '1fr 1fr',
                        gap: '10px',
                        marginTop: '15px'
                      }}>
                        <div>
                          <strong>Ticket Type:</strong>
                          <p style={{ margin: '3px 0' }}>{scannedAttendee.ticket}</p>
                        </div>
                        <div>
                          <strong>Quantity:</strong>
                          <p style={{ margin: '3px 0' }}>{scannedAttendee.quantity} ticket(s)</p>
                        </div>
                        <div>
                          <strong>Amount Paid:</strong>
                          <p style={{ margin: '3px 0' }}>₹{scannedAttendee.amount}</p>
                        </div>
                        <div>
                          <strong>Payment Status:</strong>
                          <p style={{ margin: '3px 0', textTransform: 'uppercase' }}>{scannedAttendee.paymentStatus}</p>
                        </div>
                        <div>
                          <strong>Order ID:</strong>
                          <p style={{ margin: '3px 0', fontSize: '12px' }}>{scannedAttendee.orderId}</p>
                        </div>
                        <div>
                          <strong>Scan Location:</strong>
                          <p style={{ margin: '3px 0' }}>{scannedAttendee.scanLocation}</p>
                        </div>
                        {scannedAttendee.scanCount > 1 && (
                          <div style={{ gridColumn: '1 / -1' }}>
                            <strong style={{ color: scannedAttendee.verified ? '#fff' : '#ff9800' }}>
                              ⚠️ Scanned {scannedAttendee.scanCount} times
                            </strong>
                          </div>
                        )}
                        {scannedAttendee.firstScan && (
                          <div style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
                            <strong style={{ color: scannedAttendee.verified ? '#fff' : '#4CAF50' }}>
                              ✓ First scan - Attendance marked
                            </strong>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="actions">
                      <button className="btn-approve" onClick={handleApproveEntry}>
                        Allow Entry
                      </button>
                      <button className="btn-deny" onClick={handleDenyEntry}>
                        Reject
                      </button>
                    </div>
                  </>
                )}

                <div style={{ marginTop: '20px' }}>
                  <button 
                    className="start-scan-btn"
                    onClick={stopQRScanner}
                    style={{ background: 'linear-gradient(135deg, #ff5c5c, #e53935)' }}
                  >
                    Stop Scanner
                  </button>
                  
                  {/* Manual QR Code Input (for testing when camera scan doesn't work) */}
                  <div style={{ 
                    marginTop: '20px', 
                    padding: '20px', 
                    background: '#f0f4ff', 
                    borderRadius: '12px',
                    border: '2px dashed #667eea'
                  }}>
                    <h3 style={{ 
                      margin: '0 0 10px 0', 
                      fontSize: '16px',
                      color: '#1f2937'
                    }}>
                      🔧 Manual QR Code Entry
                    </h3>
                    <p style={{ 
                      margin: '0 0 10px 0', 
                      fontSize: '14px',
                      color: '#6b7280'
                    }}>
                      If camera scan doesn't work, enter the order ID manually:
                    </p>
                    <input
                      type="text"
                      placeholder="Enter Order ID (e.g., order_S41aHlrzjwKgUq)"
                      style={{
                        width: '100%',
                        padding: '12px',
                        fontSize: '14px',
                        border: '2px solid #667eea',
                        borderRadius: '8px',
                        marginBottom: '10px',
                        fontFamily: 'monospace'
                      }}
                      id="manualQRInput"
                    />
                  <button 
                    className="start-scan-btn"
                    onClick={async () => {
                        const manualInput = document.getElementById('manualQRInput').value.trim()
                        if (!manualInput) {
                          alert('Please enter an Order ID')
                          return
                        }
                        
                        console.log('📝 Manual QR code entered:', manualInput)
                        
                        // Stop the scanner first
                        if (html5QrCodeRef.current) {
                          try {
                            await html5QrCodeRef.current.pause(true)
                          } catch (e) {
                            console.warn('Scanner already paused')
                          }
                        }
                        
                        // Manually trigger the verification callback
                        // Create a mock callback that does the same verification
                        try {
                          const qrData = manualInput
                          console.log('Verifying manually entered QR data:', qrData)

                        const token = localStorage.getItem('eventlog_auth_token')
                        const headers = {
                          'Content-Type': 'application/json'
                        }
                        if (token) {
                          headers['Authorization'] = `Token ${token}`
                        }

                        const eventId = createdEvent?.id || 1
                          
                          console.log('📡 Preparing API call...')
                          console.log('   Event ID:', eventId)
                          console.log('   QR Data:', qrData)
                          console.log('   Auth Token:', token ? 'Present' : 'Missing')

                          const requestBody = {
                            qr_data: qrData,
                            event_id: eventId,
                            scan_location: 'Main Entrance',
                            device_info: 'Manual Entry'
                          }
                          
                          console.log('📡 Sending verification request:', requestBody)
                          
                          const verifyResponse = await fetch('http://127.0.0.1:8000/api/events/verify-qr/', {
                            method: 'POST',
                            headers: headers,
                            body: JSON.stringify(requestBody)
                          })

                          console.log('📡 Verification response status:', verifyResponse.status)

                          if (!verifyResponse.ok) {
                            const errorData = await verifyResponse.json()
                            console.error('Verification error:', errorData)
                            alert(`❌ VERIFICATION FAILED\n\n${JSON.stringify(errorData, null, 2)}`)
                            return
                          }

                          const verifyData = await verifyResponse.json()
                          console.log('Verification response:', verifyData)
                          console.log('Verification status:', verifyData.status)

                          // Check if ticket should be displayed (ALLOWED or DUPLICATE)
                          const status = (verifyData.status || '').toUpperCase()
                          const isValidScan = verifyData.valid === true || 
                                             status === 'ALLOWED' || 
                                             status === 'DUPLICATE'
                          
                          console.log('Normalized status:', status)
                          console.log('Is valid scan?', isValidScan)
                          console.log('Should show attendee card:', isValidScan)

                          if (isValidScan) {
                            const ticketHolderEmail = verifyData.ticket_details?.ticket_holder_email || 
                                                     verifyData.ticket_details?.user_email || ''
                            
                            const ticketHolderName = verifyData.ticket_details?.ticket_holder_name || 
                                                     verifyData.ticket_details?.user_name || 
                                                     ticketHolderEmail?.split('@')[0] || 
                                                     'Unknown'
                            
                            const attendeeInfo = {
                              name: ticketHolderName,
                              email: ticketHolderEmail,
                              ticket: verifyData.ticket_details?.ticket_type || 'General Admission',
                              entry: verifyData.scan_details?.scan_location || 'Main Entrance',
                              photo: 'https://via.placeholder.com/80',
                              verified: true,
                              status: verifyData.status,
                              message: verifyData.message,
                              attendanceMarked: verifyData.attendance_marked,
                              orderId: verifyData.ticket_details?.razorpay_order_id || qrData,
                              paymentId: verifyData.ticket_details?.razorpay_payment_id || '',
                              amount: verifyData.ticket_details?.amount_rupees || verifyData.ticket_details?.amount || '',
                              paymentStatus: verifyData.ticket_details?.payment_status || 'paid',
                              paymentDate: verifyData.ticket_details?.payment_date || '',
                              quantity: verifyData.ticket_details?.quantity || 1,
                              scanId: verifyData.scan_details?.scan_id || verifyData.scan_details?.id,
                              scannedAt: verifyData.scan_details?.scanned_at || new Date().toISOString(),
                              scannedBy: verifyData.scan_details?.scanned_by || '',
                              scanLocation: verifyData.scan_details?.scan_location || 'Main Entrance',
                              scanCount: verifyData.scan_details?.scan_count || 1,
                              firstScan: verifyData.scan_details?.first_scan || verifyData.scan_details?.first_scanned_at
                            }
                            
                            console.log('✅ Setting verified attendee:', attendeeInfo)
                            setScannedAttendee(attendeeInfo)
                            
                            // Clear input
                            document.getElementById('manualQRInput').value = ''
                        } else {
                            alert(`❌ INVALID TICKET\n\nStatus: ${verifyData.status}\n${verifyData.message || 'Invalid ticket'}`)
                        }
                      } catch (error) {
                          console.error('Error:', error)
                          alert(`❌ ERROR\n\n${error.message}`)
                      }
                    }}
                    style={{ 
                        background: 'linear-gradient(135deg, #667eea, #764ba2)',
                        width: '100%'
                    }}
                  >
                      🔍 Verify Order ID
                  </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <footer className="footer">
          <div className="container">
            <p>&copy; 2024 EventLog. All rights reserved. Designed for Institutions & Firms.</p>
          </div>
        </footer>
      </div>
    )
  }

  // If superadmin dashboard is shown, render it
  if (showSuperAdminDashboard && isSuperAdminLoggedIn) {
    // Get all package purchases and payments
    const allPackages = JSON.parse(localStorage.getItem('eventlog_user_packages') || '[]')
    const allPayments = JSON.parse(localStorage.getItem('eventlog_payments') || '[]')
    const allOrders = JSON.parse(localStorage.getItem('eventlog_orders') || '[]')
    
    // Calculate total revenue
    const totalRevenue = allPayments.reduce((sum, payment) => {
      return sum + (payment.amount_in_rupees || payment.amount / 100 || 0)
    }, 0)
    
    // Get user data from localStorage
    const userDataString = localStorage.getItem('eventlog_user_data')
    let userData = null
    try {
      userData = userDataString ? JSON.parse(userDataString) : null
    } catch (e) {
      console.error('Error parsing user data:', e)
    }
    
    // Combine package and payment data
    const companyData = allPackages.map(pkg => {
      const relatedPayment = allPayments.find(p => 
        p.package === pkg.packageKey || 
        p.packageName === pkg.packageName ||
        (p.order_id && allOrders.find(o => o.order_id === p.order_id && o.package === pkg.packageKey))
      )
      const relatedOrder = allOrders.find(o => 
        o.package === pkg.packageKey || 
        (relatedPayment && o.order_id === relatedPayment.order_id)
      )
      
      // Get company info from user data or payment
      const companyName = userData?.organization || 
                         userData?.companyName || 
                         relatedPayment?.user_email?.split('@')[1]?.split('.')[0] || 
                         'Unknown Company'
      const userEmail = userData?.email || 
                       relatedPayment?.user_email || 
                       'N/A'
      const userName = userData?.name || 
                      userData?.username || 
                      userEmail.split('@')[0] || 
                      'N/A'
      
      return {
        ...pkg,
        payment: relatedPayment,
        order: relatedOrder,
        companyName: companyName.charAt(0).toUpperCase() + companyName.slice(1),
        userEmail: userEmail,
        userName: userName
      }
    })
    
    return (
      <div className="App">
        <header className="header">
          <nav className="navbar">
            <div className="logo">
              <h1>EventLog SuperAdmin</h1>
            </div>
            <button 
              className="logout-admin-btn"
              onClick={() => {
                setIsSuperAdminLoggedIn(false)
                setShowSuperAdminDashboard(false)
              }}
            >
              Logout
            </button>
          </nav>
        </header>

        <div className="admin-dashboard">
          <div className="container">
            <div className="admin-dashboard-header">
              <h1>SuperAdmin Dashboard</h1>
              <p className="admin-subtitle">Package Purchases & Revenue Analytics</p>
            </div>

            <div className="admin-dashboard-content">
              {/* Revenue Statistics */}
              <div className="admin-section-card">
                <h2>💰 Revenue Overview</h2>
                <div className="admin-stats">
                  <div className="stat-card" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                    <div className="stat-value">₹{totalRevenue.toFixed(2)}</div>
                    <div className="stat-label">Total Revenue</div>
                  </div>
                  <div className="stat-card" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                    <div className="stat-value">{companyData.length}</div>
                    <div className="stat-label">Total Companies</div>
                  </div>
                  <div className="stat-card" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                    <div className="stat-value">{allPackages.length}</div>
                    <div className="stat-label">Package Purchases</div>
                  </div>
                  <div className="stat-card" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
                    <div className="stat-value">
                      {companyData.filter(c => c.packageName === 'Professional').length}
                    </div>
                    <div className="stat-label">Professional Plans</div>
                  </div>
                </div>
              </div>

              {/* Package Purchases Table */}
              <div className="admin-section-card">
                <h2>🏢 Company Package Purchases</h2>
                {companyData.length === 0 ? (
                  <div className="no-data">
                    <p>No package purchases yet.</p>
                  </div>
                ) : (
                  <div className="admin-table-container">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Company Name</th>
                          <th>Contact Person</th>
                          <th>Email</th>
                          <th>Package</th>
                          <th>Price</th>
                          <th>Total Events</th>
                          <th>Payment Status</th>
                          <th>Purchase Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {companyData.map((company, index) => (
                          <tr key={company.id || index}>
                            <td>{index + 1}</td>
                            <td style={{ fontWeight: '600' }}>{company.companyName}</td>
                            <td>{company.userName}</td>
                            <td>{company.userEmail}</td>
                            <td>
                              <span style={{
                                padding: '4px 12px',
                                borderRadius: '12px',
                                fontSize: '12px',
                                fontWeight: '600',
                                background: company.packageName === 'Professional' 
                                  ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                  : company.packageName === 'Enterprise'
                                  ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
                                  : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                                color: 'white',
                                display: 'inline-block'
                              }}>
                                {company.packageName || company.packageKey}
                              </span>
                            </td>
                            <td>₹{((company.price || 0) * 83).toFixed(2)}</td>
                            <td>{company.total_events || 'Unlimited'}</td>
                            <td>
                              <span style={{
                                padding: '4px 10px',
                                borderRadius: '8px',
                                fontSize: '11px',
                                fontWeight: '600',
                                background: company.payment?.status === 'paid' 
                                  ? '#10b981' 
                                  : '#f59e0b',
                                color: 'white'
                              }}>
                                {company.payment?.status?.toUpperCase() || company.order?.status?.toUpperCase() || 'PENDING'}
                              </span>
                            </td>
                            <td>
                              {company.created_at 
                                ? new Date(company.created_at).toLocaleDateString('en-US', { 
                                    month: 'short', 
                                    day: 'numeric', 
                                    year: 'numeric' 
                                  })
                                : 'N/A'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <footer className="footer">
          <div className="container">
            <p>&copy; 2024 EventLog. All rights reserved. Designed for Institutions & Firms.</p>
          </div>
        </footer>
      </div>
    )
  }

  // If staff scanner is shown, render it
  if (showStaffScanner && isStaffLoggedIn) {
    return (
      <div className="App">
        <header className="header">
          <nav className="navbar">
            <div className="logo">
              <h1>EventLog Staff</h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '0.5rem 1rem',
                borderRadius: '8px',
                fontSize: '0.875rem'
              }}>
                👤 <strong>{staffUsername}</strong>
              </div>
              <button 
                className="logout-admin-btn"
                onClick={() => {
                  if (window.confirm('Are you sure you want to logout?')) {
                    setIsStaffLoggedIn(false)
                    setStaffUsername('')
                    setShowStaffScanner(false)
                  }
                }}
              >
                Logout
              </button>
            </div>
          </nav>
        </header>

        <div className="staff-scanner-page" style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '2rem 0'
        }}>
          <div className="container">
            <div style={{
              background: 'white',
              borderRadius: '20px',
              padding: '2rem',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
              maxWidth: '800px',
              margin: '0 auto'
            }}>
              <div style={{
                textAlign: 'center',
                marginBottom: '2rem'
              }}>
                <h1 style={{
                  fontSize: '2.5rem',
                  margin: '0 0 1rem 0',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}>
                  📹 Ticket Scanner
                </h1>
                <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>
                  Scan customer QR codes to verify tickets and mark attendance
                </p>
              </div>

              {/* Stats */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '1rem',
                marginBottom: '2rem'
              }}>
                <div style={{
                  background: 'linear-gradient(135deg, #4CAF50 0%, #66bb6a 100%)',
                  color: 'white',
                  padding: '1.5rem',
                  borderRadius: '12px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                    {scannedAttendees.length}
                  </div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>Total Scans</div>
                </div>
                <div style={{
                  background: 'linear-gradient(135deg, #2196F3 0%, #42a5f5 100%)',
                  color: 'white',
                  padding: '1.5rem',
                  borderRadius: '12px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                    {scannedAttendees.filter(a => a.status === 'present').length}
                  </div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>Allowed</div>
                </div>
                <div style={{
                  background: 'linear-gradient(135deg, #ff9800 0%, #ffa726 100%)',
                  color: 'white',
                  padding: '1.5rem',
                  borderRadius: '12px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                    {scannedAttendees.filter(a => a.status === 'duplicate').length}
                  </div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>Duplicates</div>
                </div>
              </div>

              {/* Manual Entry - PRIMARY METHOD */}
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                padding: '2rem',
                borderRadius: '16px',
                marginBottom: '2rem',
                boxShadow: '0 8px 20px rgba(102, 126, 234, 0.4)'
              }}>
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                  <h3 style={{
                    margin: '0 0 0.5rem 0',
                    color: 'white',
                    fontSize: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}>
                    <span style={{ fontSize: '2rem' }}>⌨️</span>
                    Quick Scan - Enter Order ID
                  </h3>
                  <p style={{
                    margin: 0,
                    color: 'rgba(255, 255, 255, 0.9)',
                    fontSize: '0.95rem'
                  }}>
                    Fastest and most reliable method
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexDirection: 'column' }}>
                  <input
                    type="text"
                    placeholder="Paste or type Order ID (e.g., order_S41aHlrzjwKgUq)"
                    id="staffManualInput"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        document.getElementById('verifyButton').click()
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '1rem',
                      border: '3px solid rgba(255, 255, 255, 0.3)',
                      borderRadius: '10px',
                      fontSize: '1.1rem',
                      fontFamily: 'monospace',
                      background: 'rgba(255, 255, 255, 0.95)',
                      fontWeight: '500'
                    }}
                  />
                  <button
                    id="verifyButton"
                    onClick={async () => {
                      const input = document.getElementById('staffManualInput')
                      const orderId = input.value.trim()
                      if (!orderId) {
                        alert('❌ Please enter an Order ID')
                        return
                      }
                      console.log('🔍 Manual verification:', orderId)
                      // Use the existing handler
                      await handleQRScanSuccess(orderId, { text: orderId })
                      input.value = ''
                      input.focus()
                    }}
                    style={{
                      padding: '1.25rem',
                      background: 'white',
                      color: '#667eea',
                      border: 'none',
                      borderRadius: '10px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontSize: '1.2rem',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)'
                      e.currentTarget.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.3)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)'
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.2)'
                    }}
                  >
                    🔍 Verify Ticket Now
                  </button>
                  <div style={{
                    color: 'rgba(255, 255, 255, 0.85)',
                    fontSize: '0.875rem',
                    textAlign: 'center',
                    marginTop: '0.5rem'
                  }}>
                    💡 Tip: Press Enter to verify quickly
                  </div>
                </div>
              </div>

              {/* Camera Scanner - Alternative */}
              <div style={{ marginBottom: '2rem' }}>
                <details style={{
                  background: '#f3f4f6',
                  padding: '1rem',
                  borderRadius: '12px',
                  border: '2px solid #e5e7eb'
                }}>
                  <summary style={{
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '1.1rem',
                    color: '#374151',
                    padding: '0.5rem',
                    userSelect: 'none'
                  }}>
                    📹 Camera Scanner (Alternative Method)
                  </summary>
                  <div style={{ marginTop: '1rem' }}>
                    <button
                      onClick={() => {
                        console.log('🎬 Opening Staff QR Scanner...')
                        setShowNewQRScanner(true)
                      }}
                      style={{
                        width: '100%',
                        padding: '1.5rem',
                        background: 'linear-gradient(135deg, #4CAF50 0%, #66bb6a 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        fontSize: '1.2rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)'
                        e.currentTarget.style.boxShadow = '0 6px 16px rgba(76, 175, 80, 0.4)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)'
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(76, 175, 80, 0.3)'
                      }}
                    >
                      📹 Open Camera Scanner
                    </button>
                    <div style={{
                      marginTop: '1rem',
                      padding: '1rem',
                      background: '#fef3c7',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      color: '#92400e'
                    }}>
                      <strong>⚠️ Camera Scanner Tips:</strong>
                      <ul style={{ margin: '0.5rem 0 0 1.5rem', padding: 0 }}>
                        <li>Allow camera permissions</li>
                        <li>Hold QR 15-20cm from camera</li>
                        <li>Ensure good lighting</li>
                        <li>If not working, use manual entry above ↑</li>
                      </ul>
                    </div>
                  </div>
                </details>
              </div>

              {/* Recent Scans */}
              {scannedAttendees.length > 0 && (
                <div style={{ marginTop: '2rem' }}>
                  <h3 style={{
                    margin: '0 0 1rem 0',
                    fontSize: '1.25rem',
                    color: '#1f2937'
                  }}>
                    📋 Recent Scans
                  </h3>
                  <div style={{
                    maxHeight: '300px',
                    overflowY: 'auto',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}>
                    {scannedAttendees.slice(-10).reverse().map((attendee, index) => (
                      <div
                        key={index}
                        style={{
                          padding: '1rem',
                          borderBottom: index < 9 ? '1px solid #e5e7eb' : 'none',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          background: index % 2 === 0 ? '#f9fafb' : 'white'
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: '600', color: '#1f2937' }}>
                            {attendee.name}
                          </div>
                          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                            {attendee.email}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                            {attendee.checkInTime}
                          </div>
                        </div>
                        <div>
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            background: attendee.status === 'duplicate' ? '#fef3c7' : '#dcfce7',
                            color: attendee.status === 'duplicate' ? '#92400e' : '#166534'
                          }}>
                            {attendee.status === 'duplicate' ? '⚠️ DUPLICATE' : '✓ ALLOWED'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <footer className="footer">
          <div className="container">
            <p>&copy; 2024 EventLog. All rights reserved.</p>
          </div>
        </footer>

        {/* QR Code Scanner Modal for Staff */}
        {showNewQRScanner && (
          <BetterQRScanner
            title="Scan Customer Ticket"
            onClose={() => setShowNewQRScanner(false)}
            onScanSuccess={handleQRScanSuccess}
            useBackCamera={true}
            autoStart={true}
            showSuccessScreen={false}
          />
        )}
      </div>
    )
  }

  // If admin dashboard is shown, render it
  if (showAdminDashboard && isAdminLoggedIn) {
    // Get current company name from user data
    const userDataString = localStorage.getItem('eventlog_user_data')
    let currentCompanyName = companyName
    let currentCompanyId = null
    try {
      if (userDataString) {
        const userData = JSON.parse(userDataString)
        currentCompanyName = userData.organization || userData.companyName || companyName
        currentCompanyId = userData.id || null
      }
    } catch (e) {
      console.error('Error parsing user data:', e)
    }
    
    // Filter bookings by current company
    const companyBookings = allBookings.filter(booking => 
      booking.companyName === currentCompanyName || 
      (booking.companyId && currentCompanyId && booking.companyId === currentCompanyId)
    )
    
    // Use attendance data from API if available, otherwise fall back to localStorage
    let companyAttendance = []
    if (attendanceReport && attendanceReport.scans) {
      // Transform API data to match the expected format
      companyAttendance = attendanceReport.scans.map(scan => {
        // Find the matching booking to get event name
        const matchingBooking = companyBookings.find(booking => 
          booking.orderId === scan.razorpay_order_id || 
          booking.razorpay_order_id === scan.razorpay_order_id
        )
        
        return {
          id: scan.id,
          orderId: scan.razorpay_order_id,
          email: scan.ticket_holder_email,
          scannedBy: scan.scanned_by,
          status: scan.status.toLowerCase(), // Convert ALLOWED/DUPLICATE to allowed/duplicate
          timestamp: scan.scanned_at,
          amount: parseFloat(scan.amount),
          location: scan.location,
          method: 'QR Scan',
          companyName: currentCompanyName,
          eventName: matchingBooking?.eventName || createdEvent?.name || 'Event'
        }
      })
      
      // Debug: Log attendance data for troubleshooting
      console.log('📊 Attendance Data Summary:')
      console.log('  Total scans:', companyAttendance.length)
      console.log('  All emails:', companyAttendance.map(a => a.email))
      console.log('  All order IDs:', companyAttendance.map(a => a.orderId))
    } else {
      // Fallback to localStorage data
      companyAttendance = scannedAttendees.filter(attendee => 
      attendee.companyName === currentCompanyName || 
      !attendee.companyName  // Include old records without company info
    )
    }
    
    // Debug: Log booking data for troubleshooting
    console.log('📋 Booking Data Summary:')
    console.log('  Total bookings:', companyBookings.length)
    console.log('  All emails:', companyBookings.map(b => b.email))
    console.log('  All order IDs:', companyBookings.map(b => b.orderId || b.razorpay_order_id))
    
    return (
      <div className="App">
        <header className="header">
          <nav className="navbar">
            <div className="logo">
              <h1>EventLog Admin</h1>
            </div>
            <button 
              className="logout-admin-btn"
              onClick={() => {
                setIsAdminLoggedIn(false)
                setShowAdminDashboard(false)
              }}
            >
              Logout
            </button>
          </nav>
        </header>

        <div className="admin-dashboard">
          <div className="container">
            <div className="admin-dashboard-header">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
              <h1>Admin Dashboard</h1>
              <p className="admin-subtitle">Manage ticket registrations and attendance</p>
              {companyName && (
                <p className="admin-subtitle" style={{ marginTop: '0.5rem', fontWeight: 600 }}>
                  Company: <span style={{ color: '#4f46e5' }}>{companyName}</span>
                </p>
              )}
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => {
                      // Get unique event names
                      const allEventNames = Array.from(new Set([
                        ...companyBookings.map(b => b.eventName).filter(Boolean),
                        ...companyAttendance.map(a => a.eventName).filter(Boolean)
                      ]))
                      
                      if (allEventNames.length === 0) {
                        alert('No events found to delete.')
                        return
                      }
                      
                      // Show selection dialog
                      const eventList = allEventNames.map((name, index) => `${index + 1}. ${name}`).join('\n')
                      const selectedNumbers = window.prompt(
                        `SELECT EVENTS TO DELETE\n\n` +
                        `Available events:\n${eventList}\n\n` +
                        `Enter event numbers to delete (comma-separated):\n` +
                        `Example: 1,3,5 to delete events 1, 3, and 5\n` +
                        `Or type "ALL" to delete all events`
                      )
                      
                      if (!selectedNumbers) return
                      
                      let eventsToDelete = []
                      if (selectedNumbers.trim().toUpperCase() === 'ALL') {
                        eventsToDelete = allEventNames
                      } else {
                        const numbers = selectedNumbers.split(',').map(n => parseInt(n.trim()) - 1)
                        eventsToDelete = numbers
                          .filter(n => n >= 0 && n < allEventNames.length)
                          .map(n => allEventNames[n])
                      }
                      
                      if (eventsToDelete.length === 0) {
                        alert('No valid event numbers selected.')
                        return
                      }
                      
                      const bookingsToDelete = companyBookings.filter(b => eventsToDelete.includes(b.eventName)).length
                      const attendanceToDelete = companyAttendance.filter(a => eventsToDelete.includes(a.eventName)).length
                      
                      const confirmDelete = window.confirm(
                        `⚠️ DELETE SELECTED EVENTS\n\n` +
                        `You are about to delete ${eventsToDelete.length} event${eventsToDelete.length !== 1 ? 's' : ''}:\n` +
                        `${eventsToDelete.map(e => `• ${e}`).join('\n')}\n\n` +
                        `This will permanently remove:\n` +
                        `• ${bookingsToDelete} booking record${bookingsToDelete !== 1 ? 's' : ''}\n` +
                        `• ${attendanceToDelete} attendance record${attendanceToDelete !== 1 ? 's' : ''}\n\n` +
                        `This action CANNOT be undone!`
                      )
                      
                      if (confirmDelete) {
                        // Delete bookings for selected events
                        const updatedBookings = allBookings.filter(b => !eventsToDelete.includes(b.eventName))
                        setAllBookings(updatedBookings)
                        localStorage.setItem('eventlog_bookings', JSON.stringify(updatedBookings))
                        
                        // Delete attendance for selected events
                        const updatedAttendance = scannedAttendees.filter(a => !eventsToDelete.includes(a.eventName))
                        setScannedAttendees(updatedAttendance)
                        localStorage.setItem('eventlog_attendance', JSON.stringify(updatedAttendance))
                        
                        alert(
                          `✅ Selected events deleted successfully!\n\n` +
                          `Deleted ${eventsToDelete.length} event${eventsToDelete.length !== 1 ? 's' : ''}:\n` +
                          `${eventsToDelete.map(e => `• ${e}`).join('\n')}\n\n` +
                          `Removed:\n` +
                          `• ${bookingsToDelete} booking${bookingsToDelete !== 1 ? 's' : ''}\n` +
                          `• ${attendanceToDelete} attendance record${attendanceToDelete !== 1 ? 's' : ''}`
                        )
                      }
                    }}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#f59e0b',
                      color: 'white',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '0.95rem',
                      boxShadow: '0 4px 6px rgba(245, 158, 11, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = '#d97706'
                      e.currentTarget.style.transform = 'translateY(-2px)'
                      e.currentTarget.style.boxShadow = '0 6px 10px rgba(245, 158, 11, 0.4)'
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = '#f59e0b'
                      e.currentTarget.style.transform = 'translateY(0)'
                      e.currentTarget.style.boxShadow = '0 4px 6px rgba(245, 158, 11, 0.3)'
                    }}
                  >
                    📋 Select & Delete Events
                  </button>
                  <button
                    onClick={() => {
                      const confirmDelete = window.confirm(
                        `⚠️ DELETE ALL DATA\n\n` +
                        `Are you sure you want to delete ALL bookings and attendance records?\n\n` +
                        `This will permanently remove:\n` +
                        `• ${companyBookings.length} booking record${companyBookings.length !== 1 ? 's' : ''}\n` +
                        `• ${companyAttendance.length} attendance record${companyAttendance.length !== 1 ? 's' : ''}\n` +
                        `• All event data\n\n` +
                        `This action CANNOT be undone!\n\n` +
                        `Type "DELETE ALL" in the next prompt to confirm.`
                      )
                      
                      if (confirmDelete) {
                        const confirmText = window.prompt(
                          `Final confirmation required.\n\nType "DELETE ALL" (all caps) to permanently delete ALL data:`
                        )
                        
                        if (confirmText === 'DELETE ALL') {
                          // Clear all bookings
                          setAllBookings([])
                          localStorage.setItem('eventlog_bookings', JSON.stringify([]))
                          
                          // Clear all attendance
                          setScannedAttendees([])
                          localStorage.setItem('eventlog_attendance', JSON.stringify([]))
                          
                          alert(
                            `✅ All data deleted successfully!\n\n` +
                            `Deleted:\n` +
                            `• ${companyBookings.length} booking${companyBookings.length !== 1 ? 's' : ''}\n` +
                            `• ${companyAttendance.length} attendance record${companyAttendance.length !== 1 ? 's' : ''}`
                          )
                        } else {
                          alert('❌ Deletion cancelled. Confirmation text did not match.')
                        }
                      }
                    }}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#ef4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '0.95rem',
                      boxShadow: '0 4px 6px rgba(239, 68, 68, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = '#dc2626'
                      e.currentTarget.style.transform = 'translateY(-2px)'
                      e.currentTarget.style.boxShadow = '0 6px 10px rgba(239, 68, 68, 0.4)'
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = '#ef4444'
                      e.currentTarget.style.transform = 'translateY(0)'
                      e.currentTarget.style.boxShadow = '0 4px 6px rgba(239, 68, 68, 0.3)'
                    }}
                  >
                    🗑️ Delete All Data
                  </button>
                  <button
                    onClick={fetchAttendanceReport}
                    disabled={isLoadingReport}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: isLoadingReport ? '#9ca3af' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: isLoadingReport ? 'not-allowed' : 'pointer',
                      fontWeight: '600',
                      fontSize: '0.95rem',
                      boxShadow: '0 4px 6px rgba(102, 126, 234, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {isLoadingReport ? (
                      <>
                        <span style={{ animation: 'spin 1s linear infinite' }}>⟳</span>
                        Loading...
                      </>
                    ) : (
                      <>
                        🔄 Refresh Attendance
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="admin-dashboard-content">
              {/* Overall Summary Stats */}
              <div className="admin-section-card">
                <h2>📊 Overall Summary</h2>
                <div className="admin-stats">
                  <div className="stat-card">
                    <div className="stat-value">{companyBookings.length}</div>
                    <div className="stat-label">Total Bookings</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">
                      ${companyBookings.reduce((sum, booking) => sum + (booking.totalPrice || 0), 0).toFixed(2)}
                    </div>
                    <div className="stat-label">Total Revenue</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">{companyAttendance.length}</div>
                    <div className="stat-label">Total Check-ins</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">
                      {Array.from(new Set([...companyBookings.map(b => b.eventName), ...companyAttendance.map(a => a.eventName)])).filter(Boolean).length}
                    </div>
                    <div className="stat-label">Active Events</div>
                  </div>
                  </div>
                </div>

              {/* Package-Based Organization */}
              {(() => {
                // Group bookings and attendance by package
                const packages = ['Basic', 'Professional', 'Enterprise']
                const packageColors = {
                  'Basic': { gradient: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)', light: '#dbeafe' },
                  'Professional': { gradient: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)', light: '#ede9fe' },
                  'Enterprise': { gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', light: '#fef3c7' }
                }

                const hasData = companyBookings.length > 0 || companyAttendance.length > 0

                if (!hasData) {
                  return (
                    <div className="admin-section-card">
                  <div className="no-data">
                        <p>📅 No events with registrations or attendance yet.</p>
                        <small>Create an event and start booking tickets!</small>
                  </div>
                    </div>
                  )
                }

                return packages.map(packageName => {
                  // Get bookings and attendance for this package
                  const packageBookings = companyBookings.filter(b => b.packageName === packageName || (!b.packageName && packageName === 'Basic'))
                  const packageAttendance = companyAttendance.filter(a => {
                    const booking = companyBookings.find(b => b.orderId === a.orderId || b.razorpay_order_id === a.orderId)
                    return booking?.packageName === packageName || (!booking?.packageName && packageName === 'Basic')
                  })

                  // Get unique events in this package
                  const packageEventNames = Array.from(new Set([
                    ...packageBookings.map(b => b.eventName).filter(Boolean)
                  ]))

                  // Skip empty packages
                  if (packageEventNames.length === 0) {
                    return null
                  }

                  const packageRevenue = packageBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0)

                  return (
                    <div key={packageName} style={{ marginBottom: '3rem' }}>
                      {/* Package Header */}
                      <div style={{
                        background: packageColors[packageName].gradient,
                        color: 'white',
                        padding: '1.5rem 2rem',
                        borderRadius: '16px 16px 0 0',
                        marginBottom: '0'
                      }}>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <div>
                            <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              📦 {packageName} Package
                            </h2>
                            <p style={{ margin: '0.5rem 0 0 0', opacity: 0.95, fontSize: '0.95rem' }}>
                              Events created under {packageName} plan
                            </p>
                          </div>
                          <div style={{
                            textAlign: 'right',
                            background: 'rgba(255, 255, 255, 0.2)',
                            padding: '1rem',
                            borderRadius: '12px'
                          }}>
                            <div style={{ fontSize: '1.75rem', fontWeight: '900' }}>{packageEventNames.length}</div>
                            <div style={{ fontSize: '0.875rem', opacity: 0.95 }}>Events</div>
                          </div>
                        </div>
                      </div>

                      {/* Package Stats */}
                      <div style={{
                        background: packageColors[packageName].light,
                        padding: '1.5rem 2rem',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                        gap: '1rem',
                        borderBottom: '3px solid #e5e7eb'
                      }}>
                        <div>
                          <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>
                            📊 Bookings
                          </div>
                          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1f2937' }}>
                            {packageBookings.length}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>
                            💰 Revenue
                          </div>
                          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1f2937' }}>
                            ${packageRevenue.toFixed(2)}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#6b7280', marginBottom: '0.25rem' }}>
                            ✅ Check-ins
                          </div>
                          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1f2937' }}>
                            {packageAttendance.length}
                          </div>
                        </div>
                      </div>

                      {/* Events in this Package */}
                      {packageEventNames.map(eventName => {
                  const eventBookings = packageBookings.filter(b => b.eventName === eventName)
                  const eventAttendance = packageAttendance.filter(a => a.eventName === eventName)
                  const eventRevenue = eventBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0)
                  
                  // Calculate attendance statistics
                  const allowedScans = eventAttendance.filter(a => a.status === 'allowed').length
                  const duplicateScans = eventAttendance.filter(a => a.status === 'duplicate').length
                  const deniedScans = eventAttendance.filter(a => a.status === 'denied').length
                  const totalScans = eventAttendance.length
                  
                  // Calculate unique attendees by order ID
                  const uniqueAttendees = new Set(eventAttendance.map(a => a.orderId)).size
                  
                  // For backward compatibility
                  const checkedIn = allowedScans || eventAttendance.filter(a => a.status === 'present' || a.method === 'QR Scan').length
                  const duplicates = duplicateScans
                  
                  return (
                    <div key={eventName} className="admin-section-card" style={{
                      border: '3px solid #e5e7eb',
                      borderRadius: '16px',
                      overflow: 'hidden',
                      marginBottom: '2rem'
                    }}>
                      {/* Event Header */}
                      <div style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        padding: '2rem',
                        marginBottom: 0
                      }}>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          marginBottom: '1rem'
                        }}>
                          <h2 style={{ 
                            margin: 0, 
                            fontSize: '1.75rem',
                            fontWeight: '700',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem'
                          }}>
                            📅 {eventName}
                          </h2>
                          <button
                            onClick={() => {
                              const confirmDelete = window.confirm(
                                `⚠️ DELETE EVENT DATA\n\n` +
                                `Are you sure you want to delete all data for "${eventName}"?\n\n` +
                                `This will permanently remove:\n` +
                                `• ${eventBookings.length} booking record${eventBookings.length !== 1 ? 's' : ''}\n` +
                                `• ${eventAttendance.length} attendance record${eventAttendance.length !== 1 ? 's' : ''}\n` +
                                `• $${eventRevenue.toFixed(2)} in revenue data\n\n` +
                                `This action CANNOT be undone!\n\n` +
                                `Type "DELETE" in the next prompt to confirm.`
                              )
                              
                              if (confirmDelete) {
                                const confirmText = window.prompt(
                                  `Final confirmation required.\n\nType "DELETE" (all caps) to permanently delete all data for "${eventName}":`
                                )
                                
                                if (confirmText === 'DELETE') {
                                  // Delete bookings for this event
                                  const updatedBookings = allBookings.filter(b => b.eventName !== eventName)
                                  setAllBookings(updatedBookings)
                                  localStorage.setItem('eventlog_bookings', JSON.stringify(updatedBookings))
                                  
                                  // Delete attendance for this event
                                  const updatedAttendance = scannedAttendees.filter(a => a.eventName !== eventName)
                                  setScannedAttendees(updatedAttendance)
                                  localStorage.setItem('eventlog_attendance', JSON.stringify(updatedAttendance))
                                  
                                  alert(
                                    `✅ Event data deleted successfully!\n\n` +
                                    `Deleted:\n` +
                                    `• ${eventBookings.length} booking${eventBookings.length !== 1 ? 's' : ''}\n` +
                                    `• ${eventAttendance.length} attendance record${eventAttendance.length !== 1 ? 's' : ''}\n\n` +
                                    `Event: ${eventName}`
                                  )
                                } else {
                                  alert('❌ Deletion cancelled. Confirmation text did not match.')
                                }
                              }
                            }}
                            style={{
                              background: 'rgba(239, 68, 68, 0.9)',
                              color: 'white',
                              border: 'none',
                              padding: '0.5rem 1rem',
                              borderRadius: '8px',
                              fontSize: '0.875rem',
                              fontWeight: '600',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem',
                              transition: 'all 0.2s'
                            }}
                            onMouseOver={(e) => {
                              e.currentTarget.style.background = 'rgba(239, 68, 68, 1)'
                              e.currentTarget.style.transform = 'scale(1.05)'
                            }}
                            onMouseOut={(e) => {
                              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.9)'
                              e.currentTarget.style.transform = 'scale(1)'
                            }}
                          >
                            🗑️ Delete Event Data
                          </button>
                        </div>
                        
                        {/* Event Stats */}
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                          gap: '1rem'
                        }}>
                          <div style={{
                            background: 'rgba(255, 255, 255, 0.2)',
                            padding: '1rem',
                            borderRadius: '10px',
                            textAlign: 'center'
                          }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{eventBookings.length}</div>
                            <div style={{ fontSize: '0.875rem', opacity: 0.95 }}>🎫 Bookings</div>
                          </div>
                          <div style={{
                            background: 'rgba(255, 255, 255, 0.2)',
                            padding: '1rem',
                            borderRadius: '10px',
                            textAlign: 'center'
                          }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>${eventRevenue.toFixed(2)}</div>
                            <div style={{ fontSize: '0.875rem', opacity: 0.95 }}>💰 Revenue</div>
                          </div>
                          <div style={{
                            background: 'rgba(255, 255, 255, 0.2)',
                            padding: '1rem',
                            borderRadius: '10px',
                            textAlign: 'center'
                          }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{totalScans}</div>
                            <div style={{ fontSize: '0.875rem', opacity: 0.95 }}>📊 Total Scans</div>
                          </div>
                          <div style={{
                            background: 'rgba(255, 255, 255, 0.2)',
                            padding: '1rem',
                            borderRadius: '10px',
                            textAlign: 'center'
                          }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{uniqueAttendees}</div>
                            <div style={{ fontSize: '0.875rem', opacity: 0.95 }}>👥 Unique</div>
                          </div>
                          <div style={{
                            background: 'rgba(255, 255, 255, 0.2)',
                            padding: '1rem',
                            borderRadius: '10px',
                            textAlign: 'center'
                          }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{allowedScans}</div>
                            <div style={{ fontSize: '0.875rem', opacity: 0.95 }}>✓ Allowed</div>
                          </div>
                          <div style={{
                            background: 'rgba(255, 255, 255, 0.2)',
                            padding: '1rem',
                            borderRadius: '10px',
                            textAlign: 'center'
                          }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{duplicateScans}</div>
                            <div style={{ fontSize: '0.875rem', opacity: 0.95 }}>⚠ Duplicates</div>
                          </div>
                          {deniedScans > 0 && (
                            <div style={{
                              background: 'rgba(255, 255, 255, 0.2)',
                              padding: '1rem',
                              borderRadius: '10px',
                              textAlign: 'center'
                            }}>
                              <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{deniedScans}</div>
                              <div style={{ fontSize: '0.875rem', opacity: 0.95 }}>✗ Denied</div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Registrations for this Event */}
                      {eventBookings.length > 0 && (
                        <div style={{ padding: '2rem', borderBottom: '2px solid #f3f4f6' }}>
                          <h3 style={{ 
                            fontSize: '1.25rem', 
                            fontWeight: '600', 
                            marginBottom: '1rem',
                            color: '#1f2937',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}>
                            🎫 Ticket Registrations ({eventBookings.length})
                          </h3>
                  <div className="admin-table-container">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>#</th>
                                  <th>Order ID</th>
                          <th>Name</th>
                          <th>Email</th>
                                  <th>Phone</th>
                                  <th>Type</th>
                          <th>Ticket Type</th>
                          <th>Quantity</th>
                                  <th>Amount</th>
                          <th>Booking Date</th>
                                  <th>Attendance Status</th>
                        </tr>
                      </thead>
                      <tbody>
                                {eventBookings.map((booking, index) => {
                                  // Find if this booking has attendance records
                                  // Match by Order ID first, then fallback to email if Order ID is missing/N/A
                                  const bookingOrderId = booking.orderId || booking.razorpay_order_id
                                  const hasValidOrderId = bookingOrderId && bookingOrderId !== 'N/A'
                                  
                                  const hasAttendance = eventAttendance.some(a => {
                                    if (hasValidOrderId) {
                                      // Match by Order ID if available
                                      return a.orderId === bookingOrderId
                                    } else {
                                      // Fallback to email matching if Order ID is missing
                                      return a.email && booking.email && 
                                             a.email.toLowerCase() === booking.email.toLowerCase()
                                    }
                                  })
                                  
                                  const attendanceCount = eventAttendance.filter(a => {
                                    if (hasValidOrderId) {
                                      return a.orderId === bookingOrderId
                                    } else {
                                      return a.email && booking.email && 
                                             a.email.toLowerCase() === booking.email.toLowerCase()
                                    }
                                  }).length
                                  
                                  return (
                          <tr key={booking.id}>
                            <td>{index + 1}</td>
                                      <td style={{ 
                                        fontFamily: 'monospace', 
                                        fontSize: '0.85rem',
                                        fontWeight: '600',
                                        color: bookingOrderId && bookingOrderId !== 'N/A' ? '#667eea' : '#ef4444'
                                      }}>
                                        {bookingOrderId || 'N/A'}
                                        {(!bookingOrderId || bookingOrderId === 'N/A') && (
                                          <span style={{ 
                                            fontSize: '0.7rem', 
                                            color: '#6b7280',
                                            fontFamily: 'inherit',
                                            fontWeight: 'normal',
                                            marginLeft: '0.25rem'
                                          }}>
                                            (email match)
                                          </span>
                                        )}
                                      </td>
                            <td>{booking.name}</td>
                            <td>{booking.email}</td>
                                      <td style={{ fontSize: '0.85rem' }}>{booking.phone || 'N/A'}</td>
                                      <td>
                                        {booking.isGuest || booking.paymentInfo?.isGuestPurchase ? (
                                          <span style={{
                                            background: '#667eea',
                                            color: 'white',
                                            padding: '0.25rem 0.5rem',
                                            borderRadius: '8px',
                                            fontSize: '0.75rem',
                                            fontWeight: '600'
                                          }}>
                                            🎫 Guest
                                          </span>
                                        ) : (
                                          <span style={{
                                            background: '#10b981',
                                            color: 'white',
                                            padding: '0.25rem 0.5rem',
                                            borderRadius: '8px',
                                            fontSize: '0.75rem',
                                            fontWeight: '600'
                                          }}>
                                            ✓ User
                                          </span>
                                        )}
                                      </td>
                            <td>{booking.ticketType || 'N/A'}</td>
                            <td>{booking.quantity}</td>
                                      <td style={{ fontWeight: '600', color: '#059669' }}>
                                        ${booking.totalPrice?.toFixed(2) || '0.00'}
                                      </td>
                            <td>{booking.bookingDate || 'N/A'}</td>
                                      <td>
                                        {hasAttendance ? (
                                          <span style={{
                                            background: '#10b981',
                                            color: 'white',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '12px',
                                            fontSize: '0.85rem',
                                            fontWeight: '600'
                                          }}>
                                            ✓ Checked-in {attendanceCount > 1 ? `(${attendanceCount}×)` : ''}
                                          </span>
                                        ) : (
                                          <span style={{
                                            background: '#9ca3af',
                                            color: 'white',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '12px',
                                            fontSize: '0.85rem',
                                            fontWeight: '600'
                                          }}>
                                            ○ Not Yet
                                          </span>
                                        )}
                                      </td>
                          </tr>
                                  )
                                })}
                      </tbody>
                    </table>
                  </div>
              </div>
                      )}
                      
                      {/* Attendance for this Event */}
                      {eventAttendance.length > 0 && (
                        <div style={{ padding: '2rem' }}>
                          <h3 style={{ 
                            fontSize: '1.25rem', 
                            fontWeight: '600', 
                            marginBottom: '1rem',
                            color: '#1f2937',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}>
                            ✅ Attendance Records ({eventAttendance.length} scans, {uniqueAttendees} unique)
                          </h3>
                          
                  <div className="admin-table-container">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>#</th>
                                  <th>Order ID</th>
                          <th>Email</th>
                                  <th>Amount</th>
                          <th>Check-in Time</th>
                                  <th>Scanned By</th>
                                  <th>Location</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                                {eventAttendance.map((attendee, index) => (
                          <tr key={attendee.id}>
                            <td>{index + 1}</td>
                                    <td style={{ 
                                      fontFamily: 'monospace', 
                                      fontSize: '0.875rem',
                                      fontWeight: '600',
                                      color: '#667eea'
                                    }}>
                                      {attendee.orderId || `SCAN-${attendee.id}`}
                                    </td>
                                    <td style={{ fontSize: '0.875rem', color: '#374151' }}>
                                      {attendee.email || '-'}
                                    </td>
                                    <td style={{ 
                                      fontWeight: '600',
                                      color: '#059669'
                                    }}>
                                      ${attendee.amount?.toFixed(2) || '0.00'}
                                    </td>
                                    <td style={{ fontSize: '0.875rem' }}>
                                      {attendee.timestamp ? new Date(attendee.timestamp).toLocaleString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                      }) : (attendee.checkInTime || '-')}
                                    </td>
                                    <td style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                                      {attendee.scannedBy || '-'}
                                    </td>
                                    <td style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                                      {attendee.location || '-'}
                            </td>
                            <td>
                              <span className={`status-badge ${attendee.status || 'present'}`}>
                                        {attendee.status === 'allowed' ? '✓ Allowed' : 
                                         attendee.status === 'duplicate' ? '⚠ Duplicate' : 
                                         attendee.status === 'denied' ? '✗ Denied' :
                                         attendee.status === 'present' ? '✓ Present' : 
                                 attendee.status === 'absent' ? '✗ Absent' : 
                                 '✓ Present'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                          </div>
                  </div>
                )}
                      
                      {/* No data for this event */}
                      {eventBookings.length === 0 && eventAttendance.length === 0 && (
                        <div style={{ padding: '2rem', textAlign: 'center', color: '#999' }}>
                          <p>No bookings or attendance for this event yet.</p>
              </div>
                      )}
            </div>
                  )
                })}
              </div>
                )
              }).filter(Boolean) // Remove null packages
            })()}
            </div>

              {/* Debug Info - Shows if no events are displayed */}
              {companyAttendance.length > 0 && Array.from(new Set([
                ...companyBookings.map(b => b.eventName).filter(Boolean),
                ...companyAttendance.map(a => a.eventName).filter(Boolean)
              ])).length === 0 && (
                <div className="admin-section-card" style={{
                  background: '#fef3c7',
                  border: '2px solid #fbbf24',
                  padding: '2rem'
                }}>
                  <h3 style={{ color: '#92400e', margin: '0 0 1rem 0', textAlign: 'center' }}>
                    ⚠️ Attendance Found But Not Displayed
                  </h3>
                  <div style={{ textAlign: 'left', marginBottom: '1.5rem' }}>
                    <p style={{ color: '#92400e', marginBottom: '0.5rem' }}>
                      <strong>Issue:</strong> {companyAttendance.length} attendance record{companyAttendance.length !== 1 ? 's' : ''} found without event names.
                    </p>
                    <p style={{ color: '#92400e', marginBottom: '0.5rem' }}>
                      <strong>Cause:</strong> These records were created before event name tracking was added.
                    </p>
                    <p style={{ color: '#92400e' }}>
                      <strong>Solution:</strong> Clear old data and re-scan tickets, OR add event names manually.
                    </p>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => {
                        if (window.confirm(`⚠️ Clear ${companyAttendance.length} old attendance record${companyAttendance.length !== 1 ? 's' : ''}?\n\nThis cannot be undone.\n\nContinue?`)) {
                          localStorage.removeItem('eventlog_attendance')
                          setScannedAttendees([])
                          alert('✅ Old attendance data cleared!\n\nNew scans will include event names.')
                          window.location.reload()
                        }
                      }}
                      style={{
                        padding: '0.75rem 2rem',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '1rem',
                        boxShadow: '0 4px 6px rgba(239, 68, 68, 0.3)'
                      }}
                    >
                      🗑️ Clear & Start Fresh
                    </button>
                    
                    <button
                      onClick={() => {
                        const eventName = prompt('Enter event name for these records:', createdEvent?.name || '')
                        if (eventName) {
                          const updated = scannedAttendees.map(a => ({
                            ...a,
                            eventName: a.eventName || eventName
                          }))
                          localStorage.setItem('eventlog_attendance', JSON.stringify(updated))
                          setScannedAttendees(updated)
                          alert(`✅ Added event name "${eventName}" to ${companyAttendance.length} records!`)
                          window.location.reload()
                        }
                      }}
                      style={{
                        padding: '0.75rem 2rem',
                        background: '#10b981',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '1rem',
                        boxShadow: '0 4px 6px rgba(16, 185, 129, 0.3)'
                      }}
                    >
                      ✏️ Add Event Name
                    </button>
                    
                    <button
                      onClick={() => {
                        console.log('📊 All Attendance Records:', scannedAttendees)
                        console.log('🏢 Company Attendance:', companyAttendance)
                        console.log('📋 With Event Names:', companyAttendance.filter(a => a.eventName))
                        console.log('❌ Without Event Names:', companyAttendance.filter(a => !a.eventName))
                        alert('Check browser console (F12) for detailed attendance data!')
                      }}
                      style={{
                        padding: '0.75rem 2rem',
                        background: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '1rem',
                        boxShadow: '0 4px 6px rgba(59, 130, 246, 0.3)'
                      }}
                    >
                      🔍 Debug Info
                    </button>
                  </div>
                </div>
              )}
          </div>
        </div>

        <footer className="footer">
          <div className="container">
            <p>&copy; 2024 EventLog. All rights reserved. Designed for Institutions & Firms.</p>
          </div>
        </footer>
      </div>
    )
  }

  // If company page is shown, render it instead of main content
  if (showCompanyPage && selectedPackage && !showEventDetails) {
  return (
      <div className="App">
        <header className="header">
          <nav className="navbar">
            <div className="logo">
              <h1>EventLog</h1>
            </div>
            <div className="dropdown-container">
              <button 
                className="dropdown-btn"
                onClick={() => setShowDropdown(!showDropdown)}
              >
                Login Options ▼
              </button>
              {showDropdown && (
                <div className="dropdown-menu">
                  {isStaffLoggedIn ? (
                    <>
                      <div style={{
                        padding: '0.75rem 1rem',
                        borderBottom: '1px solid #e5e7eb',
                        background: '#f0f9ff',
                        fontSize: '0.875rem',
                        color: '#1e40af'
                      }}>
                        <strong>👤 {staffUsername}</strong>
                        <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>Staff Member</div>
                      </div>
                      <button 
                        className="dropdown-item"
                        onClick={() => {
                          setShowStaffScanner(true)
                          setShowDropdown(false)
                        }}
                        style={{
                          background: 'linear-gradient(135deg, #4CAF50 0%, #66bb6a 100%)',
                          color: 'white',
                          fontWeight: '600'
                        }}
                      >
                        📹 Go to Scanner
                      </button>
                      <button 
                        className="dropdown-item"
                        onClick={() => {
                          setIsStaffLoggedIn(false)
                          setStaffUsername('')
                          setShowStaffScanner(false)
                          setShowDropdown(false)
                          alert('✅ Staff logged out successfully')
                        }}
                      >
                        🚪 Staff Logout
                      </button>
                    </>
                  ) : (
                  <button 
                    className="dropdown-item"
                    onClick={() => {
                      setShowStaffLogin(true)
                      setShowDropdown(false)
                    }}
                  >
                    👤 Staff Login
                  </button>
                  )}
                  <button 
                    className="dropdown-item"
                    onClick={() => {
                      setShowAdminLogin(true)
                      setShowDropdown(false)
                    }}
                  >
                    🛡️ Admin Login
                  </button>
                  <button 
                    className="dropdown-item"
                    onClick={() => {
                      setShowSuperAdminLogin(true)
                      setShowDropdown(false)
                    }}
                  >
                    👑 SuperAdmin Login
                  </button>
                </div>
              )}
            </div>
          </nav>
        </header>

        <div className="company-page">
          <div className="container">
            <div className="company-header">
              <div className="company-header-content">
                <div>
                  <h1>Welcome {companyName || 'to EventLog'}</h1>
                  <p className="company-subtitle">
                    {companyName 
                      ? `${companyName}'s Package Details & Event Management`
                      : 'Your Package Details & Company Information'}
                  </p>
                </div>
              </div>
            </div>

            <div className="company-content">
              {/* Selected Package Details */}
              <div className="package-details-card">
                <h2>Your Selected Package</h2>
                <div className="selected-package-info">
                  <h3>{selectedPackage.name}</h3>
                  <div className="selected-package-price">
                    {selectedPackage.price === 'Custom' ? (
                      <span className="custom-price">Custom Pricing</span>
                    ) : (
                      <>
                        <span className="currency">$</span>
                        <span className="amount">{selectedPackage.price}</span>
                        <span className="period">/{selectedPackage.period}</span>
                      </>
                    )}
                  </div>
                  <ul className="selected-package-features">
                    {selectedPackage.features.map((feature, index) => (
                      <li key={index}>{feature}</li>
                    ))}
                  </ul>
                  <div className="events-tracking">
                    {isLoadingPackages ? (
                      <div className="events-info">
                        <div className="events-label">Loading package data...</div>
                      </div>
                    ) : (
                      <>
                        <div className="events-info">
                          <div className="events-label">Events Created:</div>
                          <div className="events-count">{eventsCreated}</div>
                        </div>
                        <div className="events-info">
                          <div className="events-label">Remaining Events:</div>
                          <div className="events-remaining">
                            {userPackages.length > 0 ? (
                              (() => {
                                const latestPackage = userPackages[userPackages.length - 1]
                                // Prioritize selectedPackage.maxEvents if available, otherwise use packageKey
                                let totalEvents
                                if (selectedPackage?.maxEvents) {
                                  totalEvents = selectedPackage.maxEvents
                                } else {
                                  const packageKey = latestPackage.packageKey
                                  const packageDef = packageKey ? packages[packageKey] : null
                                  totalEvents = packageDef ? packageDef.maxEvents : (latestPackage.total_events || 10)
                                }
                                const remaining = Math.max(0, totalEvents - eventsCreated)
                                return totalEvents === Infinity ? 'Unlimited' : remaining
                              })()
                            ) : (
                              selectedPackage?.maxEvents === Infinity 
                                ? 'Unlimited' 
                                : Math.max(0, (selectedPackage?.maxEvents || 10) - eventsCreated)
                            )}
                          </div>
                        </div>
                        {userPackages.length > 0 && (() => {
                          const latestPackage = userPackages[userPackages.length - 1]
                          // Prioritize selectedPackage.maxEvents if available, otherwise use packageKey
                          let totalEvents
                          if (selectedPackage?.maxEvents) {
                            totalEvents = selectedPackage.maxEvents
                          } else {
                            const packageKey = latestPackage.packageKey
                            const packageDef = packageKey ? packages[packageKey] : null
                            totalEvents = packageDef ? packageDef.maxEvents : (latestPackage.total_events || 10)
                          }
                          return totalEvents !== Infinity && eventsCreated >= totalEvents && (
                            <div className="events-warning">
                              ⚠️ Monthly event limit reached
                            </div>
                          )
                        })()}
                        {userPackages.length === 0 && selectedPackage.maxEvents !== Infinity && eventsCreated >= selectedPackage.maxEvents && (
                          <div className="events-warning">
                            ⚠️ Monthly event limit reached
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  <div className="purchase-status">
                    <span className="status-badge">✓ Package Activated</span>
                  </div>
                </div>
              </div>

              {/* Event Creation Form */}
              <div className="company-info-card">
                <h2>Create New Event</h2>
                <form className="event-creation-form" onSubmit={async (e) => {
                  e.preventDefault()
                  const formData = new FormData(e.target)
                  
                  // Check if event limit is reached
                  const latestPackage = userPackages.length > 0 ? userPackages[userPackages.length - 1] : null
                  // Prioritize selectedPackage.maxEvents if available, otherwise use packageKey
                  let totalEvents
                  if (selectedPackage?.maxEvents) {
                    totalEvents = selectedPackage.maxEvents
                  } else if (latestPackage) {
                    const packageKey = latestPackage.packageKey
                    const packageDef = packageKey ? packages[packageKey] : null
                    totalEvents = packageDef ? packageDef.maxEvents : (latestPackage.total_events || Infinity)
                  } else {
                    totalEvents = selectedPackage?.maxEvents || Infinity
                  }
                  
                  if (totalEvents !== Infinity) {
                    if (eventsCreated >= totalEvents) {
                      alert(`You have reached your monthly event limit of ${totalEvents} events.`)
                      return
                    }
                  }
                  
                  try {
                    // Get authentication token
                    const token = localStorage.getItem('eventlog_auth_token')
                    
                    // Prepare FormData for API request
                    const apiFormData = new FormData()
                    
                    // Add basic event fields
                    apiFormData.append('name', formData.get('eventName'))
                    apiFormData.append('event_type', formData.get('eventType'))
                    apiFormData.append('start_date', formData.get('startDate'))
                    apiFormData.append('end_date', formData.get('endDate'))
                    apiFormData.append('start_time', formData.get('startTime'))
                    apiFormData.append('end_time', formData.get('endTime'))
                    apiFormData.append('location', formData.get('location'))
                    apiFormData.append('description', formData.get('description'))
                    apiFormData.append('program_lead_name', formData.get('programLeadName') || '')
                    
                    // Add optional fields
                    const registrationDeadline = formData.get('registrationDeadline')
                    if (registrationDeadline) {
                      apiFormData.append('registration_deadline', registrationDeadline)
                    }
                    
                    apiFormData.append('is_public', formData.get('publicEvent') === 'true' ? 'true' : 'false')
                    
                    // Add image files
                    const eventImageFile = formData.get('eventImage')
                    if (eventImageFile && eventImageFile.size > 0) {
                      apiFormData.append('event_image', eventImageFile)
                    }
                    
                    const celebrityPhotoFile = formData.get('celebrityPhoto')
                    if (celebrityPhotoFile && celebrityPhotoFile.size > 0) {
                      apiFormData.append('program_lead_photo', celebrityPhotoFile)
                    }
                    
                    // Add ticket types
                    const ticketTypes = []
                    const ticket1Name = formData.get('ticket1Name')
                    const ticket1Price = formData.get('ticket1Price')
                    const ticket1Quantity = formData.get('ticket1Quantity')
                    if (ticket1Name && ticket1Price && ticket1Quantity) {
                      ticketTypes.push({
                        ticket_name: ticket1Name,
                        price: parseFloat(ticket1Price),
                        quantity: parseInt(ticket1Quantity)
                      })
                    }
                    
                    const ticket2Name = formData.get('ticket2Name')
                    const ticket2Price = formData.get('ticket2Price')
                    const ticket2Quantity = formData.get('ticket2Quantity')
                    if (ticket2Name && ticket2Price && ticket2Quantity) {
                      ticketTypes.push({
                        ticket_name: ticket2Name,
                        price: parseFloat(ticket2Price),
                        quantity: parseInt(ticket2Quantity)
                      })
                    }
                    
                    const ticket3Name = formData.get('ticket3Name')
                    const ticket3Price = formData.get('ticket3Price')
                    const ticket3Quantity = formData.get('ticket3Quantity')
                    if (ticket3Name && ticket3Price && ticket3Quantity) {
                      ticketTypes.push({
                        ticket_name: ticket3Name,
                        price: parseFloat(ticket3Price),
                        quantity: parseInt(ticket3Quantity)
                      })
                    }
                    
                    // Add ticket types as JSON string (or handle based on backend requirements)
                    // Some backends expect this as a JSON string, others as form fields
                    ticketTypes.forEach((ticket, index) => {
                      apiFormData.append(`ticket_types[${index}][ticket_name]`, ticket.ticket_name)
                      apiFormData.append(`ticket_types[${index}][price]`, ticket.price.toString())
                      apiFormData.append(`ticket_types[${index}][quantity]`, ticket.quantity.toString())
                    })
                    
                    // Prepare headers
                    const headers = {}
                    if (token) {
                      headers['Authorization'] = `Token ${token}`
                    }
                    // Don't set Content-Type for FormData - browser will set it with boundary
                    
                    // Call create event API
                    const response = await fetch('http://127.0.0.1:8000/api/events/create/', {
                      method: 'POST',
                      headers: headers,
                      body: apiFormData
                    })
                    
                    if (!response.ok) {
                      let errorMessage = 'Failed to create event. Please try again.'
                      try {
                        const errorData = await response.json()
                        if (errorData.message) {
                          errorMessage = errorData.message
                        } else if (errorData.error) {
                          errorMessage = errorData.error
                        } else if (typeof errorData === 'object') {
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
                        errorMessage = `Failed to create event with status: ${response.status} ${response.statusText}`
                      }
                      alert(errorMessage)
                      return
                    }
                    
                    const eventResponse = await response.json()
                    
                    // Decide which ticket data to use:
                    // 1) Prefer ticket_types returned from backend if present
                    // 2) Otherwise fall back to tickets the user entered in the form
                    let mappedTickets = []
                    if (eventResponse.ticket_types && eventResponse.ticket_types.length > 0) {
                      mappedTickets = eventResponse.ticket_types.map(ticket => ({
                        id: ticket.id,
                        name: ticket.ticket_name,
                        price: parseFloat(ticket.price),
                        quantity: ticket.quantity
                      }))
                    } else if (ticketTypes.length > 0) {
                      mappedTickets = ticketTypes.map((ticket, index) => ({
                        id: ticket.id || index + 1,
                        name: ticket.ticket_name,
                        price: ticket.price,
                        quantity: ticket.quantity
                      }))
                    }
                    
                    // Map backend response to frontend event data format
                    const eventData = {
                      id: eventResponse.id,
                      eventName: eventResponse.name,
                      eventType: eventResponse.event_type,
                      startDate: eventResponse.start_date,
                      endDate: eventResponse.end_date,
                      startTime: eventResponse.start_time,
                      endTime: eventResponse.end_time,
                      location: eventResponse.location,
                      description: eventResponse.description,
                      registrationDeadline: eventResponse.registration_deadline,
                      publicEvent: eventResponse.is_public,
                      eventImage: eventResponse.event_image ? `http://127.0.0.1:8000${eventResponse.event_image}` : crowdImage,
                      programLeadName: eventResponse.program_lead_name || '',
                      celebrityPhoto: eventResponse.program_lead_photo ? `http://127.0.0.1:8000${eventResponse.program_lead_photo}` : null,
                      tickets: mappedTickets,
                      created_at: eventResponse.created_at,
                      updated_at: eventResponse.updated_at,
                      companyName: eventResponse.organization_name || companyName || 'EventLog',
                      packageName: selectedPackage?.name || 'Basic',
                      packageType: selectedPackage?.name?.toLowerCase() || 'basic'
                    }
                    
                    const newEventsCount = eventsCreated + 1
                    
                    // Increment events created
                    setEventsCreated(newEventsCount)
                    
                    // Store created event and show details page
                    setCreatedEvent(eventData)
                    setShowEventDetails(true)
                    
                    console.log('Event created:', eventResponse)
                    alert('Event created successfully!')
                  } catch (error) {
                    console.error('Event creation error:', error)
                    
                    // Check for CORS errors specifically
                    if (error.message && (error.message.includes('CORS') || error.message.includes('Failed to fetch') || error.name === 'TypeError')) {
                      alert('CORS Error: The backend server is not allowing requests from this origin.\n\nPlease ensure your backend server has CORS configured to allow requests from http://localhost:5173')
                    } else {
                      alert('An error occurred during event creation. Please check your connection and ensure the backend server is running at http://127.0.0.1:8000')
                    }
                  }
                }}>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="eventName">Event Name *</label>
                      <input
                        type="text"
                        id="eventName"
                        name="eventName"
                        placeholder="Enter event name"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="eventType">Event Type *</label>
                      <select id="eventType" name="eventType" required>
                        <option value="">Select event type</option>
                        <option value="conference">Conference</option>
                        <option value="seminar">Seminar</option>
                        <option value="workshop">Workshop</option>
                        <option value="webinar">Webinar</option>
                        <option value="meeting">Meeting</option>
                        <option value="exhibition">Exhibition</option>
                        <option value="training">Training</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="startDate">Start Date *</label>
                      <input
                        type="date"
                        id="startDate"
                        name="startDate"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="endDate">End Date *</label>
                      <input
                        type="date"
                        id="endDate"
                        name="endDate"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="startTime">Start Time *</label>
                      <input
                        type="time"
                        id="startTime"
                        name="startTime"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="endTime">End Time *</label>
                      <input
                        type="time"
                        id="endTime"
                        name="endTime"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="location">Location *</label>
                    <input
                      type="text"
                      id="location"
                      name="location"
                      placeholder="Enter event location or venue"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="description">Event Description *</label>
                    <textarea
                      id="description"
                      name="description"
                      rows="4"
                      placeholder="Describe your event..."
                      required
                    ></textarea>
                  </div>

                  <div className="form-group">
                    <label htmlFor="eventImage">Event Image *</label>
                    <input
                      type="file"
                      id="eventImage"
                      name="eventImage"
                      accept="image/*"
                      required
                      className="file-input"
                    />
                    <p className="file-input-hint">Upload an image for your event (JPG, PNG, GIF)</p>
                  </div>

                  <div className="form-group">
                    <label htmlFor="programLeadName">Program Lead / Celebrity Name *</label>
                    <input
                      type="text"
                      id="programLeadName"
                      name="programLeadName"
                      placeholder="Enter the name of the program lead or celebrity"
                      required
                    />
                    <p className="input-hint">Enter the full name of the person leading or hosting the event</p>
                  </div>

                  <div className="form-group">
                    <label htmlFor="celebrityPhoto">Program Lead / Celebrity Photo</label>
                    <input
                      type="file"
                      id="celebrityPhoto"
                      name="celebrityPhoto"
                      accept="image/*"
                      className="file-input"
                    />
                    <p className="file-input-hint">Upload a photo of the program leader/celebrity (JPG, PNG, GIF)</p>
                  </div>

                  <div className="form-group">
                    <label htmlFor="registrationDeadline">Registration Deadline</label>
                    <input
                      type="datetime-local"
                      id="registrationDeadline"
                      name="registrationDeadline"
                    />
                  </div>

                  {/* Ticket Types Section */}
                  <div className="ticket-types-section">
                    <h3 className="ticket-types-title">Ticket Types</h3>
                    <p className="ticket-types-subtitle">Configure up to 3 ticket types for your event</p>
                    
                    {/* Ticket Type 1 */}
                    <div className="ticket-type-card">
                      <h4>Ticket Type 1</h4>
                      <div className="form-row">
                        <div className="form-group">
                          <label htmlFor="ticket1Name">Ticket Name *</label>
                          <input
                            type="text"
                            id="ticket1Name"
                            name="ticket1Name"
                            placeholder="e.g., General Admission, VIP, Early Bird"
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="ticket1Price">Price ($) *</label>
                          <input
                            type="number"
                            id="ticket1Price"
                            name="ticket1Price"
                            placeholder="0.00"
                            min="0"
                            step="0.01"
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="ticket1Quantity">Quantity *</label>
                          <input
                            type="number"
                            id="ticket1Quantity"
                            name="ticket1Quantity"
                            placeholder="Available tickets"
                            min="1"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* Ticket Type 2 */}
                    <div className="ticket-type-card">
                      <h4>Ticket Type 2</h4>
                      <div className="form-row">
                        <div className="form-group">
                          <label htmlFor="ticket2Name">Ticket Name *</label>
                          <input
                            type="text"
                            id="ticket2Name"
                            name="ticket2Name"
                            placeholder="e.g., General Admission, VIP, Early Bird"
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="ticket2Price">Price ($) *</label>
                          <input
                            type="number"
                            id="ticket2Price"
                            name="ticket2Price"
                            placeholder="0.00"
                            min="0"
                            step="0.01"
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="ticket2Quantity">Quantity *</label>
                          <input
                            type="number"
                            id="ticket2Quantity"
                            name="ticket2Quantity"
                            placeholder="Available tickets"
                            min="1"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* Ticket Type 3 */}
                    <div className="ticket-type-card">
                      <h4>Ticket Type 3</h4>
                      <div className="form-row">
                        <div className="form-group">
                          <label htmlFor="ticket3Name">Ticket Name *</label>
                          <input
                            type="text"
                            id="ticket3Name"
                            name="ticket3Name"
                            placeholder="e.g., General Admission, VIP, Early Bird"
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="ticket3Price">Price ($) *</label>
                          <input
                            type="number"
                            id="ticket3Price"
                            name="ticket3Price"
                            placeholder="0.00"
                            min="0"
                            step="0.01"
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="ticket3Quantity">Quantity *</label>
                          <input
                            type="number"
                            id="ticket3Quantity"
                            name="ticket3Quantity"
                            placeholder="Available tickets"
                            min="1"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>
                      <input
                        type="checkbox"
                        name="publicEvent"
                        value="true"
                      />
                      Make this event public
                    </label>
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="register-submit-btn">
                      Create Event
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* Staff Login Modal */}
        {showStaffLogin && (
          <div className="modal-overlay" onClick={() => setShowStaffLogin(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setShowStaffLogin(false)}>&times;</button>
              <div className="login-form-container">
                <div className="login-header" style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  padding: '2rem',
                  borderRadius: '12px 12px 0 0',
                  marginBottom: '2rem'
                }}>
                  <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem' }}>👤 Staff Login</h2>
                  <p style={{ margin: 0, opacity: 0.9 }}>Login to scan tickets and manage attendance</p>
                </div>
                <form onSubmit={async (e) => {
                  e.preventDefault()
                  const formData = new FormData(e.target)
                  const username = formData.get('staff-username')
                  const password = formData.get('staff-password')
                  
                  console.log('🔐 Staff login attempt:', username)
                  
                  // Simple authentication (you can enhance this with backend API)
                  if (username && password) {
                    // Successful login
                    setIsStaffLoggedIn(true)
                    setStaffUsername(username)
                  setShowStaffLogin(false)
                    
                    // Redirect to staff scanner page
                    setShowStaffScanner(true)
                  } else {
                    alert('❌ Please enter both username and password')
                  }
                }} className="login-form" style={{ padding: '0 2rem 2rem 2rem' }}>
                  <div className="form-group">
                    <label htmlFor="staff-username" style={{ 
                      fontWeight: '600', 
                      marginBottom: '0.5rem',
                      display: 'block',
                      color: '#374151'
                    }}>
                      Staff Username
                    </label>
                    <input
                      type="text"
                      id="staff-username"
                      name="staff-username"
                      placeholder="Enter your username"
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        transition: 'border-color 0.3s'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#667eea'}
                      onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="staff-password" style={{ 
                      fontWeight: '600', 
                      marginBottom: '0.5rem',
                      display: 'block',
                      color: '#374151'
                    }}>
                      Password
                    </label>
                    <input
                      type="password"
                      id="staff-password"
                      name="staff-password"
                      placeholder="Enter your password"
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        transition: 'border-color 0.3s'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#667eea'}
                      onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </div>
                  <button 
                    type="submit" 
                    className="login-submit-btn"
                    style={{
                      width: '100%',
                      padding: '1rem',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      marginTop: '1.5rem',
                      transition: 'transform 0.3s, box-shadow 0.3s'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)'
                      e.target.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)'
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)'
                      e.target.style.boxShadow = 'none'
                    }}
                  >
                    🔓 Login & Start Scanning
                  </button>
                  <div style={{
                    marginTop: '1.5rem',
                    padding: '1rem',
                    background: '#f0f9ff',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    color: '#1e40af'
                  }}>
                    <strong>📋 What you can do:</strong>
                    <ul style={{ margin: '0.5rem 0 0 1.5rem', padding: 0 }}>
                      <li>Scan customer QR codes</li>
                      <li>Verify ticket validity</li>
                      <li>Mark attendance</li>
                      <li>View scan history</li>
                    </ul>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Admin Login Modal */}
        {showAdminLogin && (
          <div className="modal-overlay" onClick={() => setShowAdminLogin(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setShowAdminLogin(false)}>&times;</button>
              <div className="login-form-container">
                <div className="login-header">
                  <h2>Admin Login</h2>
                  <p>Login to access admin dashboard</p>
                </div>
                <form onSubmit={(e) => {
                  e.preventDefault()
                  const formData = new FormData(e.target)
                  const username = formData.get('admin-username')
                  const password = formData.get('admin-password')
                  
                  // Handle admin login logic here
                  console.log('Admin login submitted', { username, password })
                  
                  // Set admin as logged in and show dashboard
                  setIsAdminLoggedIn(true)
                  setShowAdminDashboard(true)
                  
                  // Close modal
                  setShowAdminLogin(false)
                }} className="login-form">
                  <div className="form-group">
                    <label htmlFor="admin-username">Username</label>
                    <input
                      type="text"
                      id="admin-username"
                      name="admin-username"
                      placeholder="Enter your username"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="admin-password">Password</label>
                    <input
                      type="password"
                      id="admin-password"
                      name="admin-password"
                      placeholder="Enter your password"
                      required
                    />
                  </div>
                  <button type="submit" className="login-submit-btn">
                    Admin Login
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* SuperAdmin Login Modal */}
        {showSuperAdminLogin && (
          <div 
            className="modal-overlay" 
            onClick={() => setShowSuperAdminLogin(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10000,
              backdropFilter: 'blur(5px)'
            }}
          >
            <div 
              className="modal-content" 
              onClick={(e) => e.stopPropagation()}
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '20px',
                padding: '0',
                maxWidth: '450px',
                width: '90%',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
                overflow: 'hidden',
                position: 'relative'
              }}
            >
              {/* Decorative Top Border */}
              <div style={{
                height: '5px',
                background: 'linear-gradient(90deg, #f093fb 0%, #f5576c 50%, #4facfe 100%)',
                width: '100%'
              }}></div>

              <div style={{ padding: '40px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '30px'
                }}>
                  <div>
                    <h2 style={{
                      margin: 0,
                      color: 'white',
                      fontSize: '28px',
                      fontWeight: '700',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <span style={{ fontSize: '32px' }}>👑</span>
                      SuperAdmin Login
                    </h2>
                    <p style={{
                      margin: '8px 0 0 0',
                      color: 'rgba(255, 255, 255, 0.9)',
                      fontSize: '14px'
                    }}>
                      Access the SuperAdmin Dashboard
                    </p>
                  </div>
                  <button 
                    className="modal-close" 
                    onClick={() => setShowSuperAdminLogin(false)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.2)',
                      border: 'none',
                      color: 'white',
                      fontSize: '28px',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'background 0.2s'
                    }}
                    onMouseOver={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.3)'}
                    onMouseOut={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.2)'}
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault()
                  const formData = new FormData(e.target)
                  const username = formData.get('superadmin-username')
                  const password = formData.get('superadmin-password')
                  
                  // SuperAdmin credentials (for programmers)
                  if (username === 'superadmin' && password === 'superadmin123') {
                    setIsSuperAdminLoggedIn(true)
                    setShowSuperAdminLogin(false)
                    setShowSuperAdminDashboard(true)
                  } else {
                    alert('Invalid SuperAdmin credentials')
                  }
                }} style={{ marginTop: '30px' }}>
                  <div style={{ marginBottom: '20px' }}>
                    <label 
                      htmlFor="superadmin-username"
                      style={{
                        display: 'block',
                        color: 'white',
                        fontSize: '14px',
                        fontWeight: '600',
                        marginBottom: '8px'
                      }}
                    >
                      Username
                    </label>
                    <input
                      type="text"
                      id="superadmin-username"
                      name="superadmin-username"
                      placeholder="Enter username"
                      required
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        borderRadius: '12px',
                        border: '2px solid rgba(255, 255, 255, 0.3)',
                        background: 'rgba(255, 255, 255, 0.95)',
                        fontSize: '15px',
                        outline: 'none',
                        transition: 'all 0.3s',
                        boxSizing: 'border-box'
                      }}
                      onFocus={(e) => {
                        e.target.border = '2px solid white'
                        e.target.background = 'white'
                        e.target.boxShadow = '0 0 0 3px rgba(255, 255, 255, 0.2)'
                      }}
                      onBlur={(e) => {
                        e.target.border = '2px solid rgba(255, 255, 255, 0.3)'
                        e.target.background = 'rgba(255, 255, 255, 0.95)'
                        e.target.boxShadow = 'none'
                      }}
                    />
                  </div>
                  <div style={{ marginBottom: '30px' }}>
                    <label 
                      htmlFor="superadmin-password"
                      style={{
                        display: 'block',
                        color: 'white',
                        fontSize: '14px',
                        fontWeight: '600',
                        marginBottom: '8px'
                      }}
                    >
                      Password
                    </label>
                    <input
                      type="password"
                      id="superadmin-password"
                      name="superadmin-password"
                      placeholder="Enter password"
                      required
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        borderRadius: '12px',
                        border: '2px solid rgba(255, 255, 255, 0.3)',
                        background: 'rgba(255, 255, 255, 0.95)',
                        fontSize: '15px',
                        outline: 'none',
                        transition: 'all 0.3s',
                        boxSizing: 'border-box'
                      }}
                      onFocus={(e) => {
                        e.target.border = '2px solid white'
                        e.target.background = 'white'
                        e.target.boxShadow = '0 0 0 3px rgba(255, 255, 255, 0.2)'
                      }}
                      onBlur={(e) => {
                        e.target.border = '2px solid rgba(255, 255, 255, 0.3)'
                        e.target.background = 'rgba(255, 255, 255, 0.95)'
                        e.target.boxShadow = 'none'
                      }}
                    />
                  </div>
                  <button 
                    type="submit"
                    style={{
                      width: '100%',
                      padding: '16px',
                      borderRadius: '12px',
                      border: 'none',
                      background: 'white',
                      color: '#667eea',
                      fontSize: '16px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}
                    onMouseOver={(e) => {
                      e.target.background = '#f8f9fa'
                      e.target.transform = 'translateY(-2px)'
                      e.target.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.3)'
                    }}
                    onMouseOut={(e) => {
                      e.target.background = 'white'
                      e.target.transform = 'translateY(0)'
                      e.target.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)'
                    }}
                  >
                    🔐 Login to Dashboard
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        <footer className="footer">
          <div className="container">
            <p>&copy; 2024 EventLog. All rights reserved. Designed for Institutions & Firms.</p>
          </div>
        </footer>
      </div>
    )
  }

  // Determine if packages section should be shown
  const latestPackage = userPackages.length > 0 ? userPackages[userPackages.length - 1] : null
  // Prioritize selectedPackage.maxEvents if available, otherwise use packageKey
  let totalEventsLimit
  if (selectedPackage?.maxEvents) {
    totalEventsLimit = selectedPackage.maxEvents
  } else if (latestPackage) {
    const packageKey = latestPackage.packageKey
    const packageDef = packageKey ? packages[packageKey] : null
    totalEventsLimit = packageDef ? packageDef.maxEvents : (latestPackage.total_events || Infinity)
  } else {
    totalEventsLimit = selectedPackage?.maxEvents || Infinity
  }

  const hasActivePackageWithRemainingEvents =
    isLoggedIn &&
    !!selectedPackage &&
    totalEventsLimit !== Infinity &&
    eventsCreated < totalEventsLimit

  return (
    <div className="App">
      {/* Navigation Header */}
      <header className="header">
        <nav className="navbar">
          <div className="logo">
            <h1>Eventlog</h1>
          </div>
          <ul className="nav-links">
            <li><a href="#home">Home</a></li>
            <li><a href="#features">Features</a></li>
            <li><a href="#packages">Packages</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
          <div className="auth-buttons">
            {isLoggedIn ? (
              <button onClick={() => {
                setIsLoggedIn(false)
                setIsRegistered(false)
                setShowCompanyPage(false)
                setShowEventDetails(false)
                setCurrentUsername('')
                // Keep localStorage data for next login
              }} className="logout-btn">Logout</button>
            ) : (
              <>
                <button onClick={handleRegisterClick} className="register-btn">Register</button>
                <button onClick={handleLoginClick} className="login-btn">Login</button>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="modal-overlay" onClick={() => { setShowForgotPassword(false); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => { setShowForgotPassword(false); }}>&times;</button>
            <div className="login-form-container">
              <div className="login-header">
                <h2>Forgot Password</h2>
                <p>Enter your email to receive a password reset link</p>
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
                  <p>
                    <a href="#" onClick={(e) => { e.preventDefault(); setShowForgotPassword(false); setShowLoginForm(true); }}>
                      ← Back to Login
                    </a>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* New Password Modal */}
      {showNewPassword && (
        <div className="modal-overlay" onClick={() => { setShowNewPassword(false); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => { setShowNewPassword(false); }}>&times;</button>
            <div className="login-form-container">
              <div className="login-header">
                <h2>Set New Password</h2>
                <p>Enter your new password</p>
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
                  <p>
                    <a href="#" onClick={(e) => { e.preventDefault(); setShowNewPassword(false); setShowForgotPassword(true); }}>
                      ← Back to Forgot Password
                    </a>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Login Form Modal */}
      {showLoginForm && !showForgotPassword && !showNewPassword && (
        <div className="modal-overlay" onClick={handleCloseLogin}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={handleCloseLogin}>&times;</button>
            <div className="login-form-container">
              <div className="login-header">
                <h2>Login to Your Account</h2>
                <p>Welcome back to Eventlog</p>
              </div>
              <form onSubmit={handleLoginSubmit} className="login-form">
                <div className="form-group">
                  <label htmlFor="login-email">Email</label>
                  <input
                    type="email"
                    id="login-email"
                    name="email"
                    placeholder="Enter your email address"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="login-password">Password</label>
                  <input
                    type="password"
                    id="login-password"
                    name="password"
                    placeholder="Enter your password"
                    required
                  />
                </div>
                <div className="forgot-password-link">
                  <a href="#" onClick={(e) => { e.preventDefault(); setShowLoginForm(false); setShowForgotPassword(true); }}>
                    Forgot Password?
                  </a>
                </div>
                <button type="submit" className="login-submit-btn" disabled={isLoggingIn}>
                  {isLoggingIn ? 'Logging in...' : 'Login'}
                </button>
                <div className="login-footer">
                  <p>Don't have an account? <a href="#" onClick={(e) => { e.preventDefault(); setShowLoginForm(false); setShowRegisterForm(true); }}>Register</a></p>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Register Form Modal */}
      {showRegisterForm && !isLoggedIn && (
        <div className="modal-overlay" onClick={handleCloseRegister}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={handleCloseRegister}>&times;</button>
            <div className="register-form-container">
              <div className="register-header">
                <h2>Create Your Account</h2>
                <p>Join Eventlog to start managing your events</p>
              </div>
              <form onSubmit={handleRegisterSubmit} className="register-form">
                <div className="form-group">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Enter your email"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="organization">Organization</label>
                  <input
                    type="text"
                    id="organization"
                    name="organization"
                    placeholder="Enter your organization name"
                    required
                  />
                </div>
                <button type="submit" className="register-submit-btn" disabled={isRegistering}>
                  {isRegistering ? 'Creating Account...' : 'Create Account'}
                </button>
                <div className="register-footer">
                  <p>Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); setShowRegisterForm(false); setShowLoginForm(true); }}>Login</a></p>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section - Show only if not logged in */}
      {!isLoggedIn && (
        <section 
          id="home" 
          className="hero"
          style={{
            backgroundImage: `linear-gradient(rgba(237, 1, 217, 0.36), rgba(0, 90, 234, 0.4)), url(${crowdImage})`
          }}
        >
          <div className="hero-content">
            <h1 className="animate-slide">
              Power Your Events.<br />
              Sell Your Tickets.
            </h1>
            <p className="animate-fade">
              A complete platform for companies to create events, manage audiences,
              and sell tickets effortlessly.
            </p>
          </div>
          <div className="hero-image animate-zoom">
            <img src={mobileImage} alt="Dashboard" />
          </div>
        </section>
      )}

      {/* If user has active package with remaining events, show a shortcut to event creation instead of packages */}
      {hasActivePackageWithRemainingEvents && (
        <section id="packages" className="packages-section">
          <div className="container">
            <h2 className="section-title">Create Your Next Event</h2>
            <p className="section-subtitle">
              Your package is active. You can create up to {totalEventsLimit} events. You have already created {eventsCreated}.
            </p>
            <div className="packages-grid">
              <div className="package-card featured">
                <div className="package-header">
                  <h3 className="package-name">Event Creation</h3>
                  <div className="package-price">
                    <span className="amount">
                      {totalEventsLimit === Infinity ? 'Unlimited Events' : `${totalEventsLimit - eventsCreated} Events Remaining`}
                    </span>
                  </div>
                </div>
                <div className="package-body">
                  <ul className="package-features">
                    <li>Create and publish new events</li>
                    <li>Configure ticket types and pricing</li>
                    <li>Upload event and program lead images</li>
                    <li>Manage registrations and attendance</li>
                  </ul>
                  <button
                    className="package-btn primary"
                    onClick={() => setShowCompanyPage(true)}
                  >
                    Go to Event Creation
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Packages Section - visible when no active package or event limit reached */}
      {!hasActivePackageWithRemainingEvents && (
        <section id="packages" className="packages-section">
          <div className="container">
            <h2 className="section-title">Choose Your Package</h2>
            <p className="section-subtitle">Select the perfect plan for your organization's needs</p>
            
            <div className="packages-grid">
            {/* Package 1: Basic */}
            <div className="package-card">
              <div className="package-header">
                <h3 className="package-name">Basic</h3>
                <div className="package-price">
                  <span className="currency">$</span>
                  <span className="amount">49</span>
                  <span className="period">/month</span>
                </div>
              </div>
              <div className="package-body">
                <ul className="package-features">
                  <li>Up to 5 Events per Month</li>
                  <li>100 Participants per Event</li>
                  <li>Basic Event Logs</li>
                  <li>Email Support</li>
                  <li>Standard Templates</li>
                </ul>
                <button
                  className="package-btn"
                  onClick={() => handlePackagePurchase('basic')}
                  disabled={isPurchasingPackage}
                >
                  {isLoggedIn ? (isPurchasingPackage ? 'Processing...' : 'Buy Now') : 'Get Started'}
                </button>
              </div>
            </div>

            {/* Package 2: Professional */}
            <div className="package-card featured">
              <div className="popular-badge">Most Popular</div>
              <div className="package-header">
                <h3 className="package-name">Professional</h3>
                <div className="package-price">
                  <span className="currency">$</span>
                  <span className="amount">99</span>
                  <span className="period">/month</span>
                </div>
              </div>
              <div className="package-body">
                <ul className="package-features">
                  <li>Up to 10 Events per Month</li>
                  <li>500 Participants per Event</li>
                  <li>Advanced Event Logs</li>
                  <li>Priority Email Support</li>
                  <li>Custom Templates</li>
                  <li>Analytics Dashboard</li>
                  <li>API Access</li>
                </ul>
                <button
                  className="package-btn primary"
                  onClick={() => handlePackagePurchase('professional')}
                  disabled={isPurchasingPackage}
                >
                  {isLoggedIn ? (isPurchasingPackage ? 'Processing...' : 'Buy Now') : 'Get Started'}
                </button>
              </div>
            </div>

              {/* Package 3: Enterprise */}
              <div className="package-card">
                <div className="package-header">
                  <h3 className="package-name">Enterprise</h3>
                  <div className="package-price">
                    <span className="currency">$</span>
                    <span className="amount">199</span>
                    <span className="period">/month</span>
                  </div>
                </div>
                <div className="package-body">
                  <ul className="package-features">
                    <li>Up to 15 Events per Month</li>
                    <li>Unlimited Participants</li>
                    <li>Comprehensive Event Logs</li>
                    <li>24/7 Priority Support</li>
                    <li>Full Customization</li>
                    <li>Advanced Analytics</li>
                    <li>Full API Access</li>
                    <li>Dedicated Account Manager</li>
                  </ul>
                  <button
                    className="package-btn"
                    onClick={() => handlePackagePurchase('enterprise')}
                    disabled={isPurchasingPackage}
                  >
                    {isLoggedIn ? (isPurchasingPackage ? 'Processing...' : 'Buy Now') : 'Get Started'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer - hide when logged in and choosing a package */}
      {(!isLoggedIn || selectedPackage) && (
        <footer className="footer">
          <div className="container">
            <p>&copy; 2024 Eventlog. All rights reserved. Designed for Institutions & Firms.</p>
          </div>
        </footer>
      )}

      {/* New QR Code Scanner Modal */}
      {showNewQRScanner && (
        <BetterQRScanner
          title="Scan Ticket QR Code"
          onClose={() => setShowNewQRScanner(false)}
          onScanSuccess={handleQRScanSuccess}
          useBackCamera={true}
          autoStart={true}
          showSuccessScreen={false}
        />
      )}
      </div>
  )
}

export default App
