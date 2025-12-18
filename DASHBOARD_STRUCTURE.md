# PayrollWise Employee Dashboard - Final Structure

## Dashboard Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  PayrollWise                                    [Avatar] Logout
│  Green Gradient Navbar (#27ae60 → #229954)
└─────────────────────────────────────────────────────────────┘
┌──────────────────┬───────────────────────────────────────────┐
│   Sidebar        │           Main Content Area               │
│                  │                                           │
│ 📊 Dashboard     │  Dashboard (Active Section)               │
│ ⏱️ Attendance    │                                           │
│ 📅 Leave Mgmt    │  ┌─────────────┬──────────┬────────────┐ │
│ 💰 Salary        │  │ My Details  │ Salary   │ Quick      │ │
│ 💬 HR Comm       │  │ Card        │ Snapshot │ Stats      │ │
│ ⚙️ Settings      │  │             │          │            │ │
│                  │  │ Name: ...   │ Base: $  │ Present: 0 │ │
│ Green Active     │  │ Email: ...  │ Gross: $ │ Absent: 0  │ │
│ State Indicator  │  │ Dept: ...   │ Net: $   │ Leave: 0   │ │
│                  │  └─────────────┴──────────┴────────────┘ │
└──────────────────┴───────────────────────────────────────────┘

## Tab Contents

### ATTENDANCE TAB
┌─────────────────────────────────────────────────────────┐
│  ⏱️ Attendance Overview (Last 10 Days)                  │
├─────────────────────────────────────────────────────────┤
│ Date      │ Day │ Status        │ Check-in  │ Check-out│
├───────────┼─────┼───────────────┼───────────┼──────────┤
│ Dec 18    │ Wed │ ✓ Present     │ 09:00 AM  │ 05:30 PM │
│ Dec 17    │ Tue │ ✓ Present     │ 08:45 AM  │ 06:00 PM │
│ Dec 16    │ Mon │ ✗ Absent      │ -         │ -        │
└─────────────────────────────────────────────────────────┘

### LEAVE TAB
┌──────────────┬──────────────┐
│ Casual Leave │ Sick Leave   │
│ 10 Days      │ 5 Days       │
│ Available    │ Available    │
└──────────────┴──────────────┘

[Request Leave Button]

┌────────────────────────────────────────────────────────┐
│ Start    │ End      │ Type    │ Duration │ Reason│Status│
├──────────┼──────────┼─────────┼──────────┼───────┼──────┤
│ Dec 20   │ Dec 22   │ Casual  │ 3 days   │ ... │ ✓App │
│ Dec 25   │ Dec 25   │ Personal│ 1 day    │ ... │ ⏳Pend│
└────────────────────────────────────────────────────────┘

### SALARY & PAYSLIP TAB
┌──────────────────────┬──────────────────────┐
│ This Month's Salary  │ YTD Earnings         │
│ $3,500               │ $42,000              │
└──────────────────────┴──────────────────────┘

**Salary Breakdown**
┌──────────────────┬────────┐
│ Component        │ Amount │
├──────────────────┼────────┤
│ Base Salary      │ $3,000 │
│ Allowances       │ $300   │
│ Bonus            │ $200   │
│ Gross Salary     │ $3,500 │
│ Deductions       │ $350   │
│ Tax              │ $175   │
│ Net Salary       │ $2,975 │
└──────────────────┴────────┘

**Recent Payslips**
┌────────────────────────────────────────────────────┐
│ Dec 2024 - Net: $2,975           [Download Button] │
│ Nov 2024 - Net: $2,975           [Download Button] │
│ Oct 2024 - Net: $2,975           [Download Button] │
└────────────────────────────────────────────────────┘

### HR COMMUNICATIONS TAB
┌──────────────┬──────────────┬──────────────┐
│ HR Dept      │ Payroll Team │ Employee Rel │
├──────────────┼──────────────┼──────────────┤
│ Sarah        │ Michael      │ Emily        │
│ Johnson      │ Chen         │ Davis        │
│              │              │              │
│ 📧 Email     │ 📧 Email     │ 📧 Email     │
│ 📞 Call      │ 📞 Call      │ 📞 Call      │
└──────────────┴──────────────┴──────────────┘

### SETTINGS TAB
☑ Email Notifications
☑ SMS Notifications
☐ Auto-Download Payslips

[Change Password Button]
```

## Color Coding System

### Status Indicators
- ✓ **Green** (#27ae60): Present, Approved, Active
- ⏳ **Yellow** (#f39c12): Pending, In Progress
- ✗ **Red** (#e74c3c): Absent, Rejected, Error

### Components
- **Headers**: Green gradient
- **Cards**: White with subtle shadows
- **Accents**: Green borders and highlights
- **Text**: Dark gray for primary, medium gray for secondary

## Data Flow

```
┌──────────────────┐
│  Employee Login  │
│   (index.html)   │
└────────┬─────────┘
         │
         ▼
┌──────────────────────────────┐
│ GET /login (Backend)         │
│ → Verify credentials         │
│ → Generate JWT token         │
│ → Store in localStorage      │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Employee Dashboard Loads     │
│ (employee-dashboard.html)    │
└────────┬─────────────────────┘
         │
    ┌────┴────┬────────┬───────┬────────┬────────┐
    ▼         ▼        ▼       ▼        ▼        ▼
┌─────┐ ┌────────┐ ┌─────┐ ┌───────┐ ┌────┐ ┌──────┐
│User │ │Salary  │ │Att. │ │Leaves │ │Pay │ │Payroll
│Data │ │Info    │ │Data │ │Data   │ │slip│ │Hist
└─────┘ └────────┘ └─────┘ └───────┘ └────┘ └──────┘
  /user  /salary   /attend /leave  /payslip /payroll
                                              -history

All requests include: Authorization: Bearer [JWT Token]
```

## Modal Windows

### Payslip Download Modal
```
┌─────────────────────────────────────────────┐
│  Download Payslip                        ✕  │
├─────────────────────────────────────────────┤
│  Are you sure you want to download your     │
│  payslip for December 2024?                 │
│                                             │
│  Gross Salary:      $3,500                  │
│  Deductions:        $350                    │
│  Net Salary:        $2,975                  │
├─────────────────────────────────────────────┤
│                  [Cancel] [Download Payslip]│
└─────────────────────────────────────────────┘
```

### Leave Request Modal
```
┌─────────────────────────────────────────────┐
│  Request Leave                           ✕  │
├─────────────────────────────────────────────┤
│  Leave Type:  [Casual ▼]                    │
│  Start Date:  [2024-12-20]                  │
│  End Date:    [2024-12-22]                  │
│  Reason:      [Textarea...]                 │
│                                             │
├─────────────────────────────────────────────┤
│              [Cancel] [Submit Request]      │
└─────────────────────────────────────────────┘
```

## Responsive Breakpoints

- **Desktop (1024px+)**: Full sidebar, 3-column grid
- **Tablet (768px-1024px)**: Side sidebar, 2-column grid
- **Mobile (480px-768px)**: Horizontal scrollable sidebar, 1-column
- **Small Mobile (<480px)**: Stacked layout, optimized touch targets

## File Structure

```
frontends/
├── employee-frontend/
│   ├── employee-dashboard.html (NEW - Complete)
│   ├── script.js (NEW - Complete)
│   ├── style.css (UPDATED - Professional styling)
│   └── dashboard.html (Legacy - not used)
│
└── index.html (Login page)
```

## Key Metrics Display

- **Present Days**: Count from attendance records
- **Absent Days**: Count from attendance records
- **Leave Pending**: Count with status="Pending"
- **Leave Approved**: Count with status="Approved"
- **Net Salary**: Calculated from payroll table
- **YTD Earnings**: Net salary × 12 months

## Security Features

✓ JWT token authentication
✓ Authorization headers on all requests
✓ Automatic logout if no token
✓ Password hashing (bcrypt)
✓ Token expiration (24 hours)
✓ CORS enabled for API access

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)
