# Employee Dashboard - Testing Guide

## Quick Start

### 1. **Access the Employee Dashboard**

**URL:** `http://localhost:8080/employee-frontend/employee-dashboard.html`

**Note:** You must be logged in. If not redirected automatically, login first at `http://localhost:8080/index.html`

### 2. **Test Credentials**

Use any of the 5 employee accounts:

```
Employee 1:
  Email: employee1@payrollwise.com
  Password: password123

Employee 2:
  Email: employee2@payrollwise.com
  Password: password123

Employee 3:
  Email: employee3@payrollwise.com
  Password: password123

Employee 4:
  Email: employee4@payrollwise.com
  Password: password123

Employee 5:
  Email: employee5@payrollwise.com
  Password: password123
```

---

## Testing Each Feature

### **DASHBOARD TAB** (Default View)

#### My Details Card
- [ ] Full Name displays correctly
- [ ] Email address shows your login email
- [ ] Department displays (e.g., "Engineering")
- [ ] Position shows role (e.g., "Employee")
- [ ] All fields have proper styling with green left border

#### Salary Snapshot Card
- [ ] Base Salary shows: $3,000
- [ ] Allowances shows: $300
- [ ] Bonus shows: $200
- [ ] Gross Salary shows: $3,500 (highlighted in green)
- [ ] Deductions shows: $350
- [ ] Tax shows: $175
- [ ] Net Salary shows: $2,975 (highlighted in green)
- [ ] Values are properly formatted with $ symbol

#### Quick Stats Card
- [ ] Present Days shows a number (e.g., 18)
- [ ] Absent Days shows a number (e.g., 2)
- [ ] Leave Pending shows correct count
- [ ] Leave Approved shows correct count
- [ ] Each stat has correct emoji icon
- [ ] Stats are displayed in a 2-column grid

---

### **ATTENDANCE TAB**

#### Table Display
- [ ] Last 10 days of attendance records show
- [ ] Columns display: Date, Day, Status, Check-in, Check-out
- [ ] Dates are properly formatted (e.g., "Dec 18, 2024")
- [ ] Days show 3-letter format (e.g., "Wed", "Thu")
- [ ] Status badges are color-coded:
  - Green for "Present"
  - Red for "Absent"
- [ ] Check-in times display (or "-" if absent)
- [ ] Check-out times display (or "-" if absent)

#### Interactivity
- [ ] Hover over table rows (background changes slightly)
- [ ] Table is scrollable on small screens
- [ ] Loading message appears initially

---

### **LEAVE MANAGEMENT TAB**

#### Leave Balance Cards
- [ ] Casual Leave card shows available days (e.g., "10")
- [ ] Sick Leave card shows available days (e.g., "5")
- [ ] "Days Available" text appears under each number
- [ ] Cards have green top border

#### Leave Requests Table
- [ ] Table columns: Start Date, End Date, Type, Duration, Reason, Status
- [ ] All existing leave requests display
- [ ] Dates are properly formatted
- [ ] Duration shows calculated days (e.g., "3 days")
- [ ] Reason text displays correctly
- [ ] Status badges are color-coded:
  - Green for "Approved"
  - Yellow for "Pending"
  - Red for "Rejected"

#### Request Leave Button
- [ ] Button is visible and green
- [ ] Clicking opens leave request modal
- [ ] Modal appears centered on screen with semi-transparent backdrop

#### Leave Request Modal
- [ ] Modal has title "Request Leave"
- [ ] Leave Type dropdown has options: Casual, Sick, Personal
- [ ] Start Date has date picker
- [ ] End Date has date picker
- [ ] Reason textarea accepts text
- [ ] Cancel button closes modal
- [ ] Submit button sends request to backend
- [ ] Success message appears after submission
- [ ] Table updates with new leave request

---

### **SALARY & PAYSLIP TAB**

#### Header Cards
- [ ] "This Month's Salary" shows: $2,975 (Net Salary)
- [ ] "YTD Earnings" shows: $35,700 (12 months × Net)
- [ ] Cards have green left border
- [ ] Values are formatted with commas

#### Salary Breakdown Table
- [ ] Table shows all salary components
- [ ] Components include:
  - Base Salary: $3,000
  - Allowances: $300
  - Bonus: $200
  - Gross Salary: $3,500
  - Deductions: $350
  - Tax: $175
  - Net Salary: $2,975
- [ ] Table has green header
- [ ] Amounts are properly formatted

#### Recent Payslips Section
- [ ] Header shows "Recent Payslips"
- [ ] Each payslip item shows:
  - Month and Year (e.g., "December 2024")
  - Net amount (e.g., "Net: $2,975")
  - Download button
- [ ] Payslips are displayed for last 6 months
- [ ] Download buttons are visible and clickable

#### Payslip Download
- [ ] Clicking download opens modal dialog
- [ ] Modal shows confirmation message
- [ ] Modal displays salary preview:
  - Gross Salary
  - Deductions
  - Net Salary
- [ ] Cancel button closes modal
- [ ] Download button shows success alert
- [ ] Modal closes after download

---

### **HR COMMUNICATIONS TAB**

#### Contact Cards
- [ ] Three cards display:
  1. HR Department (Sarah Johnson)
  2. Payroll Team (Michael Chen)
  3. Employee Relations (Emily Davis)

#### Card Content
For each card:
- [ ] Header shows department/role name
- [ ] Name displays correctly
- [ ] Email address shows
- [ ] Phone number shows
- [ ] Email button (📧) is clickable
- [ ] Call button (📞) is clickable
- [ ] Cards have green gradient header
- [ ] Hover effect lifts card slightly

#### Button Actions
- [ ] Email button opens default email client
- [ ] Call button shows alert (web version limitation)

---

### **SETTINGS TAB**

#### Account Settings
- [ ] Checkboxes display for:
  - Email Notifications (checked)
  - SMS Notifications (checked)
  - Auto-Download Payslips (unchecked)
- [ ] Checkboxes are clickable and toggle
- [ ] Labels align properly

#### Password & Security
- [ ] "Change Password" button displays
- [ ] Button is styled as secondary (gray)
- [ ] Clicking button shows alert (feature coming soon)

---

## Navigation Testing

### Sidebar Navigation
- [ ] All menu items are visible:
  - 📊 Dashboard
  - ⏱️ Attendance
  - 📅 Leave Management
  - 💰 Salary & Payslip
  - 💬 HR Communications
  - ⚙️ Settings

- [ ] Clicking each item switches tabs
- [ ] Only one tab displays at a time
- [ ] Active menu item has green highlight
- [ ] Section title updates when switching
- [ ] Smooth fade animation occurs

### Navbar Navigation
- [ ] User name displays in navbar
- [ ] User role displays in navbar
- [ ] Logout button is visible
- [ ] Logout button redirects to login page
- [ ] User can login again after logout

---

## Styling & Design Testing

### Colors
- [ ] Navbar has green gradient (#27ae60 → #229954)
- [ ] All headers have green gradient
- [ ] Green accent borders on cards
- [ ] Status badges are properly colored:
  - Present = Green
  - Absent = Red
  - Approved = Green
  - Pending = Yellow
  - Rejected = Red

### Responsive Design

#### Desktop (1200px+)
- [ ] Sidebar is 250px wide, vertical
- [ ] Main content is full width
- [ ] Cards display in 3-column grid
- [ ] All text is readable

#### Tablet (768px-1199px)
- [ ] Layout adjusts gracefully
- [ ] Cards stack to 2 columns
- [ ] Tables are still readable
- [ ] Sidebar remains visible

#### Mobile (480px-767px)
- [ ] Sidebar scrolls horizontally
- [ ] Cards stack to 1 column
- [ ] Tables are scrollable
- [ ] Buttons are touch-friendly

---

## Performance Testing

### Data Loading
- [ ] Page loads within 2 seconds
- [ ] All API calls complete successfully
- [ ] No console errors appear
- [ ] Data updates without page refresh

### Modal Performance
- [ ] Modals open immediately
- [ ] Modal can be closed with X button
- [ ] Modal can be closed by clicking outside
- [ ] Modal can be closed with Cancel button

### Navigation Performance
- [ ] Tab switching is instant
- [ ] No lag when scrolling tables
- [ ] Hover effects are smooth
- [ ] Animations are fluid

---

## Error Handling Testing

### Network Issues
- [ ] Missing token redirects to login
- [ ] Failed API calls show appropriate messages
- [ ] Retry functionality works (if implemented)

### Data Validation
- [ ] Leave form requires all fields
- [ ] Date validation works (end date > start date)
- [ ] Reason textarea requires input
- [ ] Submit button disabled until valid

---

## Cross-Browser Testing

### Browsers to Test
- [ ] Chrome (Latest)
- [ ] Firefox (Latest)
- [ ] Safari (Latest)
- [ ] Edge (Latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

### Expected Results
- [ ] Layout displays correctly
- [ ] All colors render properly
- [ ] Modals function correctly
- [ ] Forms submit successfully
- [ ] No console errors

---

## Security Testing

### Authentication
- [ ] Cannot access dashboard without login
- [ ] Token is required for all API calls
- [ ] Logout properly clears session
- [ ] Cannot access other user's data

### Data Privacy
- [ ] Only logged-in user's data displays
- [ ] URLs don't expose sensitive info
- [ ] API responses are authenticated
- [ ] No sensitive data in console

---

## Accessibility Testing

### Keyboard Navigation
- [ ] Tab through all interactive elements
- [ ] Buttons are keyboard accessible
- [ ] Form fields are properly labeled
- [ ] Tab order is logical

### Screen Reader Testing
- [ ] Section headers are announced
- [ ] Table headers are associated with data
- [ ] Buttons have descriptive labels
- [ ] Form labels are linked to inputs

### Visual Testing
- [ ] Color contrast is sufficient
- [ ] Text size is readable
- [ ] Icons have text labels
- [ ] Focus indicators are visible

---

## Quick Test Checklist

```
✓ Employee can login
✓ Dashboard loads with real data
✓ All tabs are accessible
✓ Employee details display correctly
✓ Salary information shows current month
✓ Attendance records show last 10 days
✓ Leave requests display with status
✓ Can request new leave
✓ Can view payslips
✓ Can download payslips with confirmation
✓ HR contacts display correctly
✓ Can send emails to HR
✓ Navbar shows correct user info
✓ Logout functionality works
✓ Mobile responsive design works
✓ All styling matches HR dashboard
```

---

## Support & Debugging

### Common Issues

**Issue:** Page shows "Loading..." indefinitely
- **Solution:** Check if backend server is running on port 5003
- **Check:** `netstat -an | findstr 5003`

**Issue:** Data shows as $0 or "-"
- **Solution:** Check if database has sample data
- **Check:** Query database directly to verify records exist

**Issue:** Modal doesn't appear
- **Solution:** Check browser console for JavaScript errors
- **Check:** Clear localStorage and refresh page

**Issue:** Responsive layout not working
- **Solution:** Clear browser cache
- **Check:** Test in incognito/private mode

---

## Submitting Test Results

When reporting issues, please include:
1. Browser and version
2. Device type (Desktop/Tablet/Mobile)
3. Steps to reproduce
4. Expected vs. actual results
5. Screenshots (if applicable)
6. Console errors (if any)
