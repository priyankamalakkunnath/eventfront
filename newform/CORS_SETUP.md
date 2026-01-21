# CORS Configuration for Backend

## The Issue
The frontend (running on `http://localhost:5173`) cannot make requests to the backend (`http://127.0.0.1:8000`) due to CORS (Cross-Origin Resource Sharing) restrictions.

## Solution: Configure CORS on Backend

### For Django Backend:

1. **Install django-cors-headers:**
   ```bash
   pip install django-cors-headers
   ```

2. **Add to INSTALLED_APPS in settings.py:**
   ```python
   INSTALLED_APPS = [
       ...
       'corsheaders',
       ...
   ]
   ```

3. **Add CORS middleware (should be near the top):**
   ```python
   MIDDLEWARE = [
       'corsheaders.middleware.CorsMiddleware',  # Add this first
       'django.middleware.common.CommonMiddleware',
       ...
   ]
   ```

4. **Configure CORS settings in settings.py:**
   ```python
   # Allow requests from frontend
   CORS_ALLOWED_ORIGINS = [
       "http://localhost:5173",
       "http://127.0.0.1:5173",
   ]
   
   # Or allow all origins (for development only)
   # CORS_ALLOW_ALL_ORIGINS = True
   
   # Allow credentials (cookies, authorization headers)
   CORS_ALLOW_CREDENTIALS = True
   
   # Allow specific headers
   CORS_ALLOW_HEADERS = [
       'accept',
       'accept-encoding',
       'authorization',
       'content-type',
       'dnt',
       'origin',
       'user-agent',
       'x-csrftoken',
       'x-requested-with',
   ]
   ```

5. **Restart your Django server:**
   ```bash
   python manage.py runserver
   ```

### For Flask Backend:

1. **Install flask-cors:**
   ```bash
   pip install flask-cors
   ```

2. **Configure in your Flask app:**
   ```python
   from flask import Flask
   from flask_cors import CORS
   
   app = Flask(__name__)
   CORS(app, origins=["http://localhost:5173", "http://127.0.0.1:5173"])
   ```

### For Express.js Backend:

```javascript
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
```

## After Configuration

Once CORS is properly configured on your backend, the frontend registration should work without errors.
