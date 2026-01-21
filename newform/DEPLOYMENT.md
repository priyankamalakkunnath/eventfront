# 🚀 Production Deployment Guide

## ✅ **Pre-Deployment Checklist**

### 1️⃣ **Update API Configuration**

Before deploying, you MUST update the API URLs:

#### Option A: Environment Variables (Recommended)

Create `.env.production` file in the `newform` directory:

```env
# Production Environment Variables
VITE_API_BASE_URL=https://your-backend-domain.com
VITE_RAZORPAY_KEY=rzp_live_your_production_key
```

#### Option B: Update config.js Directly

Edit `newform/src/config.js` and change:

```javascript
// Change this line:
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

// To:
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://your-backend-domain.com';
```

---

### 2️⃣ **Update Razorpay Keys**

Replace test keys with production keys in:
- `.env.production` file, OR
- `newform/src/config.js` file

```javascript
export const RAZORPAY_KEY = 'rzp_live_YOUR_PRODUCTION_KEY';
```

---

### 3️⃣ **Update Backend CORS Settings**

In your Django backend, add your frontend domain to CORS_ALLOWED_ORIGINS:

```python
# settings.py
CORS_ALLOWED_ORIGINS = [
    "https://your-frontend-domain.com",
    "https://www.your-frontend-domain.com",
]
```

---

## 🏗️ **Build for Production**

### Step 1: Install Dependencies

```bash
cd newform
npm install
```

### Step 2: Build Production Bundle

```bash
npm run build
```

This creates an optimized production build in the `dist` folder.

### Step 3: Test Production Build Locally

```bash
npm run preview
```

Visit `http://localhost:4173` to test the production build.

---

## 🌐 **Hosting Options**

### **Option 1: Vercel (Recommended)**

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
cd newform
vercel
```

3. Set environment variables in Vercel dashboard:
   - `VITE_API_BASE_URL` = `https://your-backend.com`
   - `VITE_RAZORPAY_KEY` = `rzp_live_xxx`

---

### **Option 2: Netlify**

1. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Build and deploy:
```bash
cd newform
npm run build
netlify deploy --prod --dir=dist
```

3. Set environment variables in Netlify dashboard

---

### **Option 3: Manual Hosting (VPS/cPanel)**

1. Build the project:
```bash
cd newform
npm run build
```

2. Upload the `dist` folder contents to your web server

3. Configure web server (nginx example):
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/eventlog/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 📋 **Environment Variables**

Create these files in the `newform` directory:

### `.env.development` (for local development)
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_RAZORPAY_KEY=rzp_test_your_test_key
```

### `.env.production` (for production)
```env
VITE_API_BASE_URL=https://api.your-domain.com
VITE_RAZORPAY_KEY=rzp_live_your_production_key
```

---

## 🔒 **Security Checklist**

- ✅ Update all localhost URLs to production URLs
- ✅ Use production Razorpay keys
- ✅ Enable HTTPS (SSL certificate)
- ✅ Configure CORS on backend
- ✅ Remove console.logs (optional)
- ✅ Enable security headers
- ✅ Test all payment flows
- ✅ Test QR code scanning
- ✅ Test continuous scanning mode

---

## 🧪 **Testing in Production**

After deployment, test these features:

1. ✅ User registration and login
2. ✅ Event creation
3. ✅ Ticket purchasing (with real payment)
4. ✅ QR code ticket generation
5. ✅ QR code scanning (continuous mode)
6. ✅ Admin dashboard
7. ✅ Attendance tracking
8. ✅ Package upgrades

---

## 📱 **Mobile Optimization**

The app is mobile-responsive, but test on:
- ✅ Mobile browsers (Chrome, Safari)
- ✅ Tablet devices
- ✅ Different screen sizes
- ✅ Camera permissions for QR scanning

---

## 🐛 **Common Issues**

### Issue 1: API calls failing
**Solution:** Check CORS settings and API_BASE_URL

### Issue 2: Razorpay not loading
**Solution:** Verify Razorpay key is correct

### Issue 3: QR scanner not working
**Solution:** Ensure HTTPS is enabled (camera requires secure context)

### Issue 4: 404 on page refresh
**Solution:** Configure server for SPA routing (see nginx config above)

---

## 📊 **Performance Optimization**

Already included:
- ✅ Vite production build (minified, optimized)
- ✅ Code splitting
- ✅ Asset optimization
- ✅ Tree shaking

Optional improvements:
- Add CDN for static assets
- Enable compression (gzip/brotli)
- Add caching headers
- Use image optimization

---

## 🔄 **Continuous Deployment**

Set up automatic deployments:

### GitHub + Vercel
1. Connect repository to Vercel
2. Configure environment variables
3. Auto-deploy on push to main branch

### GitHub + Netlify
1. Connect repository to Netlify
2. Configure build settings
3. Auto-deploy on push to main branch

---

## 📞 **Support**

For deployment issues:
1. Check browser console for errors
2. Check network tab for failed API calls
3. Verify environment variables
4. Test backend API separately
5. Check CORS configuration

---

## ✅ **Deployment Complete!**

Your Eventlog frontend is now live! 🎉

Remember to:
- Monitor for errors
- Test all features
- Keep dependencies updated
- Backup configurations
