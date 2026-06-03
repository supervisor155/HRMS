# HRMS - D&F Enterprise Ltd
## Human Resource Management System

### Setup Instructions

#### 1. Database Setup
1. Open MySQL Workbench or phpMyAdmin
2. Run the SQL file: `backend/db.sql`
3. This creates the HRMS database with all tables and sample data
4. Default login: **username:** `admin` | **password:** `admin123`

#### 2. Backend Setup
```bash
cd backend
# Edit .env and set your MySQL password if needed
npm start
# Server runs on http://localhost:5000
```

#### 3. Frontend Setup
```bash
cd frontend
npm start
# App runs on http://localhost:3000
```

---

### Features
- ✅ Secure session-based login
- ✅ Full CRUD: Employees, Departments, Positions, Users
- ✅ Live search on all pages
- ✅ Employee status management (active, on leave, blacklisted, dismissed, resigned)
- ✅ Leave Report: employees on leave grouped by department with leave dates and total count
- ✅ Printable leave report
- ✅ Fully responsive UI

### Database Schema
- **Department**: DepartmentID (PK), DepartmentName
- **Position**: PositionID (PK), PositionName, RequiredQualification
- **Employee**: EmployeeID (PK), ..., DepartmentID (FK), PositionID (FK)
- **Users**: UserID (PK), Username, Password, EmployeeID (FK)
