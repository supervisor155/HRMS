/**
 * pages/LeaveReport.js
 * Employee Leave Status Report — accessible to admin and manager only.
 *
 * Displays all employees currently "on leave", grouped by department.
 * Shows:
 *   - Department name and count of employees on leave
 *   - Employee name, position, email, and leave start date
 *   - Total count across all departments
 *   - Print button (hides UI chrome via CSS @media print)
 */

import React, { useEffect, useState } from 'react';
import api from '../api';

export default function LeaveReport() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  /* Fetch leave report data on mount */
  useEffect(() => {
    api.get('/employees/report/on-leave')
      .then(r => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="no-data">Loading report...</div>;

  const today = new Date().toLocaleDateString('en-RW', {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <>
      <div className="page-header">
        <h1>Leave Report</h1>
        <button className="btn btn-secondary" onClick={() => window.print()}>🖨 Print Report</button>
      </div>

      <div className="report-card">
        {/* Report header bar */}
        <div className="report-header-bar">
          <h2>D&amp;F Enterprise Ltd — Employee Leave Status Report</h2>
          <p>Generated: {today} &nbsp;|&nbsp; Shows employees currently on leave</p>
        </div>

        {/* Summary row */}
        <div className="report-summary">
          <div>
            <div className="total">{data?.total ?? 0}</div>
            <div className="label">Employees On Leave</div>
          </div>
          <div>
            <div className="total" style={{ fontSize: '1.4rem' }}>
              {Object.keys(data?.departments || {}).length}
            </div>
            <div className="label">Departments Affected</div>
          </div>
        </div>

        {/* Empty state */}
        {data?.total === 0 && (
          <div className="no-data" style={{ padding: '3rem' }}>
            No employees are currently on leave.
          </div>
        )}

        {/* Departments grouped tables */}
        {Object.entries(data?.departments || {}).map(([dept, emps]) => (
          <div key={dept} className="report-dept">
            <div className="dept-header">
              <strong>{dept}</strong>
              <span className="dept-count">{emps.length} on leave</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Employee Name</th>
                  <th>Position</th>
                  <th>Email</th>
                  <th>Leave Start Date</th>
                </tr>
              </thead>
              <tbody>
                {emps.map((e, i) => (
                  <tr key={e.EmployeeID}>
                    <td>{i + 1}</td>
                    <td>{e.EmpFirstName} {e.EmpLastName}</td>
                    <td>{e.PositionName || '—'}</td>
                    <td>{e.EmpEmail}</td>
                    <td style={{ fontWeight: 600, color: '#d35400' }}>
                      {e.LeaveStartDate
                        ? new Date(e.LeaveStartDate).toLocaleDateString('en-RW', {
                            year: 'numeric', month: 'long', day: 'numeric'
                          })
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </>
  );
}
