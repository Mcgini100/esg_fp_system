# User Guide & Login Credentials

## System Access

### How to Login

1. Navigate to the application URL (http://localhost:3000)
2. Enter your email address and password
3. Click "Sign In"

### Login Page
The login page provides a clean interface for authentication. After successful login, you'll be redirected to your personalized dashboard based on your role and permissions.

---

## User Roles & Permissions

### 1. System Administrator (Admin)

**Email:** `admin@esg.com`  
**Password:** `admin123`

**Department:** IT  
**Position:** System Administrator

#### Permissions:
- ✅ Full system access
- ✅ View all dashboards
- ✅ Generate all report types
- ✅ Manage alerts
- ✅ Edit bank data
- ✅ Approve data changes
- ✅ **Manage users** (create, edit, delete)
- ✅ **View Admin Panel**
- ✅ **Access system logs**
- ✅ **Reset user passwords**
- ✅ **Configure system settings**

#### Dashboard Access:
- Overview Tab
- ESG Scoring Tab
- Risk Engine Tab
- Forecasting Tab
- Heatmap Tab
- Impact Valuation Tab
- Compliance Tab
- **Admin Tab** (unique to Admin)

---

### 2. Risk Manager (Analyst)

**Email:** `risk@esg.com`  
**Password:** `risk123`

**Department:** Risk Management  
**Position:** Manager

#### Permissions:
- ✅ View all dashboards
- ✅ Generate all report types
- ✅ Manage alerts
- ✅ View risk analytics
- ❌ Cannot edit bank data
- ❌ Cannot approve data changes
- ❌ No user management
- ❌ No admin panel access

#### Dashboard Access:
- Overview Tab
- ESG Scoring Tab
- Risk Engine Tab
- Forecasting Tab
- Heatmap Tab
- Impact Valuation Tab
- Compliance Tab

---

### 3. ESG Compliance Officer (Analyst)

**Email:** `esg@esg.com`  
**Password:** `esg123`

**Department:** ESG Compliance  
**Position:** Officer

#### Permissions:
- ✅ View all dashboards
- ✅ Generate all report types
- ✅ Manage alerts
- ✅ View ESG analytics
- ❌ Cannot edit bank data
- ❌ Cannot approve data changes
- ❌ No user management
- ❌ No admin panel access

#### Dashboard Access:
- Overview Tab
- ESG Scoring Tab
- Risk Engine Tab
- Forecasting Tab
- Heatmap Tab
- Impact Valuation Tab
- Compliance Tab

---

### 4. Executive Director (Viewer)

**Email:** `exec@esg.com`  
**Password:** `exec123`

**Department:** Executive  
**Position:** Director

#### Permissions:
- ✅ View all dashboards
- ❌ Cannot generate reports
- ❌ Cannot manage alerts
- ❌ Cannot edit data
- ❌ Read-only access

#### Dashboard Access:
- Overview Tab
- ESG Scoring Tab
- Risk Engine Tab
- Forecasting Tab
- Heatmap Tab
- Impact Valuation Tab
- Compliance Tab

---

## User Management (Admin Only)

### Creating New Users

1. Log in as **Admin** (`admin@esg.com` / `admin123`)
2. Navigate to the **Admin Tab**
3. Click **"Add User"**
4. Fill in the following details:
   - **Full Name**: User's full name
   - **Email**: Valid email address (used for login)
   - **Password**: Secure password (minimum 6 characters)
   - **Department**: Select from dropdown
   - **Position**: User's job title
   - **Role**: admin / analyst / viewer
5. Click **"Create User"**

### Editing Users

1. In the **Admin Tab**, locate the user
2. Click the **Edit (pencil)** icon
3. Modify the user details
4. Click **"Update User"**

### Resetting User Passwords

1. In the **Admin Tab**, locate the user
2. Click the **Key** icon
3. Enter a new password (minimum 6 characters)
4. Confirm the password reset

### Deleting Users

1. In the **Admin Tab**, locate the user
2. Click the **Trash** icon (only available for non-admin users)
3. Confirm deletion

---

## Dashboard Navigation

### Overview Tab
- **Statistics Cards**: Key metrics including sector ESG average, mean ROA, active risk flags, and RBZ compliance
- **Live Bank Dashboard**: Table with all banks showing ESG scores, ROA, NPL, and status
- **ESG Sector Trends**: Historical trend chart (2018-2024)
- **Model Coefficient**: Explanation of the fixed effects model

### ESG Scoring Tab
- **ESG Score Distribution**: List of all banks with category breakdown
- **Detailed Scoring**: Click any bank to view detailed ESG scores by category
- **Historical Trends**: ESG trends over time with line chart

### Risk Engine Tab
- **Risk Cards**: Clickable cards showing High Risk, Watch List, Low Risk, and Active Alerts
- **Banks by Risk Level**: List of banks with risk scores and levels
- **Risk Analysis Modal**: Click any bank or risk card for detailed analysis with mitigation strategies
- **ESG-to-ROA Simulator**: Interactive tool to see how ESG improvements affect ROA

### Forecasting Tab
- **ESG Forecast Chart**: Projected ESG scores for 1-5 years
- **Improvement Recommendations**: Actionable suggestions based on current scores
- **Parameter Controls**: Adjust ESG scores and forecast horizon

### Heatmap Tab
- **Indicator Adoption Matrix**: Visual representation of which banks have adopted each ESG indicator
- **Category Summary**: Adoption rates by category (Environmental, Social, Governance)

### Impact Valuation Tab
- **ROI Calculator**: Calculate potential profit from ESG improvements
- **Profit Attribution Chart**: Bar chart showing ESG-driven profit by bank
- **Detailed Profit Table**: Breakdown of profit attribution per institution

### Compliance Tab
- **Regulatory Framework Tracking**: Compliance with RBZ, GRI, and IFRS standards
- **Compliance Summary**: Overall compliance rates and statistics
- **Gap Analysis**: Identifies areas needing improvement

### Admin Tab (Admin Only)
- **User Management**: Create, edit, delete users
- **System Logs**: View user activity, login attempts, and system events
- **System Settings**: Configure security and notification preferences

---

## Features Guide

### Real-time Notifications

**How to use:**
- Notifications appear as toast messages in the top-right corner
- Click the **Bell icon** in the header to open the Notification Center
- Mark notifications as read by clicking the checkmark
- Delete notifications by clicking the trash icon
- Filter notifications by "All", "Unread", or "Read"

### Risk Analysis

**How to use:**
1. Navigate to the **Risk Engine Tab**
2. Click on any bank in the "Banks by Risk Level" section
3. View detailed risk analysis including:
   - Why the risk was triggered
   - Impact on the bank
   - Mitigation strategies
   - Priority level
   - Estimated recovery time
4. Click "Acknowledge & Take Action" to resolve the alert

### Report Generation

**How to use:**
1. Click the **"Generate Report"** button in the header
2. Select report type:
   - ESG Performance Report
   - Risk Assessment Report
   - Compliance Report
3. Choose format (JSON or CSV)
4. Select date range (for ESG reports)
5. Click **"Generate Report"**
6. For CSV: File downloads automatically
7. For JSON: Preview in console

### Settings & Profile

**How to use:**
1. Click your profile avatar in the top-right corner
2. Select **"Settings"**
3. Update:
   - **Profile Picture**: Upload an image
   - **Dark Mode**: Toggle between light and dark themes
   - **Password**: Change your password

### Logout

**How to use:**
1. Click your profile avatar
2. Select **"Sign Out"**
3. You will be redirected to the login page

---

## Troubleshooting

### Login Issues

| Problem | Solution |
|---------|----------|
| Invalid credentials | Check email and password (case sensitive) |
| Account deactivated | Contact system administrator |
| Can't access Admin Tab | Verify you logged in as admin@esg.com |

### Data Not Loading

| Problem | Solution |
|---------|----------|
| Banks not showing | Check backend connection: `npm run dev` in backend folder |
| Charts not rendering | Clear browser cache and refresh |
| Alerts not appearing | Check MongoDB connection and run seed script |

### Report Generation Fails

| Problem | Solution |
|---------|----------|
| CSV not downloading | Check browser popup blocker |
| JSON error | Check backend console for errors |
| No data in report | Ensure banks are seeded in database |

### Notification Issues

| Problem | Solution |
|---------|----------|
| Not receiving real-time alerts | Check WebSocket connection in browser console |
| Unread count incorrect | Refresh the page or mark all as read |
| Old notifications persisting | Clear notifications or contact admin to clear logs |

---

## Quick Reference

### Login Credentials Summary

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@esg.com | admin123 |
| **Risk Manager** | risk@esg.com | risk123 |
| **ESG Officer** | esg@esg.com | esg123 |
| **Executive** | exec@esg.com | exec123 |

### Key Shortcuts

| Action | Location |
|--------|----------|
| Generate Report | Header button |
| View Notifications | Bell icon in header |
| User Settings | Profile avatar dropdown |
| Admin Panel | Admin tab (admin only) |
| Risk Details | Click any bank in Risk tab |
| Alert Details | Click any alert card |

### API Base URL
- Local Development: `http://localhost:5000/api`
- Production: Configured in `.env.local`

### Support Contact
- **Email**: support@esg-monitoring.com
- **System Administrator**: admin@esg.com

---

## Best Practices

### For Risk Managers
- Review High Risk banks daily
- Monitor NPL trends weekly
- Run risk assessment reports monthly
- Acknowledge critical alerts immediately

### For ESG Officers
- Update ESG scores quarterly
- Generate ESG performance reports monthly
- Monitor compliance gaps
- Review heatmap for indicator adoption

### For Executives
- Review overview dashboard weekly
- Generate compliance reports quarterly
- Monitor key metrics (ESG avg, ROA, NPL)
- Review risk summary for high-level decisions

### For Admins
- Review system logs weekly
- Manage user access promptly
- Clear old logs monthly
- Update user roles as needed

---

## Security Guidelines

1. **Password Security**
   - Change default passwords immediately after first login
   - Use strong passwords (8+ characters, mix of letters, numbers, symbols)
   - Never share your password

2. **Session Management**
   - Log out when leaving your workstation
   - Session automatically expires after inactivity
   - Report suspicious activity to admin

3. **Data Privacy**
   - Only access data relevant to your role
   - Do not share sensitive information
   - Report data breaches immediately

---

© 2026 ESG-FP Monitoring System. All rights reserved.