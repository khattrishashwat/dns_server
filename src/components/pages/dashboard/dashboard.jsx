import React, { useState, useEffect } from 'react'

function Dashboard() {
    const [isActive, setIsActive] = useState(false);

    useEffect(() => {
        // Check localStorage on mount
        const activePage = localStorage.getItem('activePage') || 'dashboard';
        setIsActive(activePage === 'dashboard');
        
        // Listen for page change events
        const handlePageChange = (e) => {
            setIsActive(e.detail.page === 'dashboard');
        };
        
        window.addEventListener('pageChanged', handlePageChange);
        
        return () => {
            window.removeEventListener('pageChanged', handlePageChange);
        };
    }, []);

  return (
  <div className="dashboard-content" id="dashboardContent" style={{ display: isActive ? "block" : "none" }}>
  <section className="dashboard-banner">
    <div className="banner-content">
      <div className="banner-text">
        <h1>Professional DNS Management</h1>
        <p>
          Monitor, configure, and optimize your DNS infrastructure with our
          advanced dashboard.
        </p>
      </div>
      <div className="banner-graphic">
        <div className="dns-graphic">
          <div className="dns-graphic-inner">
            <i className="fas fa-globe" />
          </div>
        </div>
      </div>
    </div>
  </section>
  {/* Summary Cards */}
  <div className="summary-cards">
    <div className="summary-card">
      <div className="card-header">
        <div className="card-icon">
          <i className="fas fa-globe-americas" />
        </div>
        <span className="card-trend trend-up">+12%</span>
      </div>
      <div className="card-value">42</div>
      <div className="card-label">Total Domains</div>
    </div>
    <div className="summary-card">
      <div className="card-header">
        <div className="card-icon">
          <i className="fas fa-check-circle" />
        </div>
        <span className="card-trend trend-up">+5%</span>
      </div>
      <div className="card-value">36</div>
      <div className="card-label">Active Domains</div>
    </div>
  </div>
  {/* Domain Table Section */}
  <section className="domain-section">
    <div className="section-header">
      <h2 className="section-title">Managed Domains</h2>
      <div className="table-actions">
        <input
          type="text"
          className="table-search"
          placeholder="Search domains..."
        />
        <select className="table-search">
          <option>All Status</option>
          <option>Active</option>
          <option>Expired</option>
          <option>Pending</option>
        </select>
      </div>
    </div>
    <div className="table-responsive">
      <table className="domain-table">
        <thead>
          <tr>
            <th style={{ width: 40 }}>
              <input type="checkbox" id="domainSelectAll" />
            </th>
            <th>Domain Name</th>
            <th>Status</th>
            <th>Expiration Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="domainTableBody">
          <tr>
            <td>
              <input type="checkbox" className="domain-checkbox" />
            </td>
            <td className="domain-name">example.com</td>
            <td>
              <span className="status-badge status-active">Active</span>
            </td>
            <td>2024-12-15</td>
            <td>
              <div className="action-buttons">
                <button
                  className="btn btn-primary btn-sm manage-dns-btn"
                  data-domain="example.com"
                >
                  <i className="fas fa-cog" /> Manage DNS
                </button>
              </div>
            </td>
          </tr>
          <tr>
            <td>
              <input type="checkbox" className="domain-checkbox" />
            </td>
            <td className="domain-name">business.io</td>
            <td>
              <span className="status-badge status-active">Active</span>
            </td>
            <td>2025-03-22</td>
            <td>
              <div className="action-buttons">
                <button
                  className="btn btn-primary btn-sm manage-dns-btn"
                  data-domain="business.io"
                >
                  <i className="fas fa-cog" /> Manage DNS
                </button>
              </div>
            </td>
          </tr>
          <tr>
            <td>
              <input type="checkbox" className="domain-checkbox" />
            </td>
            <td className="domain-name">itsmystore.shop</td>
            <td>
              <span className="status-badge status-active">Active</span>
            </td>
            <td>2025-08-30</td>
            <td>
              <div className="action-buttons">
                <button
                  className="btn btn-primary btn-sm manage-dns-btn"
                  data-domain="itsmystore.shop"
                >
                  <i className="fas fa-cog" /> Manage DNS
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</div>

  )
}

export default Dashboard
