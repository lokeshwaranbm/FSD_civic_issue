# Civic Connect - Default Test Credentials

## Login Credentials for All Roles

### 1. **Citizen Role**
- **Email**: c1@gmail.com
- **Password**: c1@123
- **Access**: Citizen Dashboard - Report issues, track complaints, view community issues

### 2. **Staff Role**
- **Email**: s1@gmail.com
- **Password**: s1@123
- **Access**: Staff Dashboard - Manage assigned issues, update statuses, coordinate teams

### 3. **Admin Role**
- **Email**: admin@gmail.com
- **Password**: admin@123
- **Access**: Admin Dashboard - Comprehensive system management including:
  - **Dashboard Analytics**: KPI cards, monthly trends, category distribution, staff performance
  - **Complaint Management**: Filter, search, assign complaints with advanced controls
  - **Staff Management**: Add/remove staff, view performance metrics, manage departments
  - **Category Management**: Create/edit/delete civic issue categories
  - **SLA Monitoring**: Track resolution deadlines, identify overdue complaints, monitor service quality
  - **Map View**: Geographic visualization of complaints, identify hotspots, area-wise analysis

**Alternative Admin Credentials**:
- **Email**: admin@erode.gov.in
- **Password**: Admin@2026
- **Access**: Full administrative control panel for Erode Municipal Corporation

---

## How to Test

1. **Start Backend**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   Backend runs on: `http://localhost:5000`

2. **Start Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev -- --host
   ```
   Frontend runs on: `http://localhost:5173`

3. **Login Steps**:
   - Open frontend URL
   - You'll see the login page
   - Enter email and password from above
   - Select the corresponding **Role** (Citizen / Staff / Admin)
   - Click **Login**

4. **Session Persistence**:
   - Token stored in localStorage
   - Auto-restores session on page reload
   - Click **Logout** in profile/dashboard to clear session

---

## Features Included

✅ **Secure Authentication**
- Password hashing with bcrypt (salted, 12 rounds)
- JWT tokens (8 hour expiry)
- Session persistence with localStorage

✅ **Form Validation**
- Email format validation
- Password required checks
- Role selection required

✅ **User Feedback**
- Loading states ("Signing in...")
- Success/error messages
- Disabled buttons during authentication

✅ **Role-Based Access**
- Citizens → Citizen Dashboard (Report, Track, Community Issues)
- Staff/Admin → Role Dashboard (System management)
- Protected endpoints on backend with middleware

✅ **Forgot Password**
- Reset via email (seeded reset tokens in dev mode)
- Token expiry (15 minutes)
- Set new password safely

✅ **Input Security**
- Sanitization (XSS prevention)
- Rate limiting (10 attempts per 15 min login, 5 per forgot-password)
- Email validation

✅ **Responsive Design**
- Mobile-first login page
- Professional card layout
- Accessible form fields

---

## Testing Notes

- Default users are created on first server startup
- Passwords reset: use "Forgot Password" flow with seeded reset tokens (shown in dev mode)
- Staff/Admin screens are placeholder UI (can be extended with real dashboards)
- Citizens get full citizen app with reporting, tracking, notifications
