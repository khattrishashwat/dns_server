import React, { useState, useEffect } from 'react'

function DNS() {
    const [isActive, setIsActive] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
    const [selectedRecords, setSelectedRecords] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [dnsRecords, setDnsRecords] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        recordType: '',
        hostName: '',
        recordValue: '',
        ttlValue: 3600,
        priorityValue: 10
    });
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingRecordId, setEditingRecordId] = useState(null);
    const [ttlCustom, setTtlCustom] = useState(false);
    const [customTtlValue, setCustomTtlValue] = useState('');

    useEffect(() => {
        // Check localStorage on mount
        const activePage = localStorage.getItem('activePage') || 'dashboard';
        setIsActive(activePage === 'dns');
        
        // Load DNS records from localStorage or initialize with sample data
        const savedRecords = localStorage.getItem('dnsRecords');
        if (savedRecords) {
            setDnsRecords(JSON.parse(savedRecords));
        } else {
            // Initialize with sample data
            const sampleRecords = [
                {
                    id: '1',
                    type: 'a',
                    host: 'www',
                    value: '192.168.1.100',
                    ttl: 3600,
                    priority: null,
                    status: 'active'
                },
                {
                    id: '2',
                    type: 'a',
                    host: '@',
                    value: '192.168.1.1',
                    ttl: 86400,
                    priority: null,
                    status: 'active'
                },
                {
                    id: '3',
                    type: 'aaaa',
                    host: 'www',
                    value: '2001:0db8:85a3:0000:0000:8a2e:0370:7334',
                    ttl: 3600,
                    priority: null,
                    status: 'active'
                },
                {
                    id: '4',
                    type: 'cname',
                    host: 'mail',
                    value: 'mail.google.com',
                    ttl: 7200,
                    priority: null,
                    status: 'active'
                },
                {
                    id: '5',
                    type: 'mx',
                    host: '@',
                    value: 'mail.itsmystore.shop',
                    ttl: 14400,
                    priority: 10,
                    status: 'active'
                },
                {
                    id: '6',
                    type: 'txt',
                    host: '@',
                    value: 'v=spf1 include:_spf.google.com ~all',
                    ttl: 3600,
                    priority: null,
                    status: 'active'
                },
                {
                    id: '7',
                    type: 'ns',
                    host: '@',
                    value: 'ns1.itsmystore.shop',
                    ttl: 172800,
                    priority: null,
                    status: 'active'
                }
            ];
            setDnsRecords(sampleRecords);
            localStorage.setItem('dnsRecords', JSON.stringify(sampleRecords));
        }

        // Listen for page change events
        const handlePageChange = (e) => {
            setIsActive(e.detail.page === 'dns');
        };
        
        window.addEventListener('pageChanged', handlePageChange);
        
        return () => {
            window.removeEventListener('pageChanged', handlePageChange);
        };
    }, []);

    // Save DNS records to localStorage whenever they change
    useEffect(() => {
        if (dnsRecords.length > 0) {
            localStorage.setItem('dnsRecords', JSON.stringify(dnsRecords));
        }
    }, [dnsRecords]);

    const handleTabClick = (tab) => {
        setActiveTab(tab);
    };

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleCheckboxChange = (recordId) => {
        setSelectedRecords(prev => {
            if (prev.includes(recordId)) {
                return prev.filter(id => id !== recordId);
            } else {
                return [...prev, recordId];
            }
        });
    };

    const handleSelectAll = () => {
        if (selectedRecords.length === filteredRecords.length) {
            setSelectedRecords([]);
        } else {
            setSelectedRecords(filteredRecords.map(record => record.id));
        }
    };

    const handleBulkDelete = () => {
        if (selectedRecords.length === 0) return;
        
        if (window.confirm(`Are you sure you want to delete ${selectedRecords.length} record(s)?`)) {
            const updatedRecords = dnsRecords.filter(record => !selectedRecords.includes(record.id));
            setDnsRecords(updatedRecords);
            setSelectedRecords([]);
        }
    };

    const handleExportCSV = () => {
        const headers = ['Type', 'Host', 'Value', 'TTL', 'Priority', 'Status'];
        const csvData = filteredRecords.map(record => [
            record.type.toUpperCase(),
            record.host === '@' ? '@' : `${record.host}.itsmystore.shop`,
            record.value,
            `${record.ttl} seconds`,
            record.priority || 'N/A',
            record.status
        ]);
        
        const csvContent = [
            headers.join(','),
            ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dns-records-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    };

    const handleAddRecord = () => {
        setIsEditMode(false);
        setEditingRecordId(null);
        setFormData({
            recordType: '',
            hostName: '',
            recordValue: '',
            ttlValue: 3600,
            priorityValue: 10
        });
        setTtlCustom(false);
        setCustomTtlValue('');
        setShowModal(true);
    };

    const handleEditRecord = (record) => {
        setIsEditMode(true);
        setEditingRecordId(record.id);
        setFormData({
            recordType: record.type,
            hostName: record.host,
            recordValue: record.value,
            ttlValue: record.ttl,
            priorityValue: record.priority || 10
        });
        
        // Check if TTL is custom (not in standard options)
        const standardTtls = [300, 3600, 7200, 14400, 86400];
        if (!standardTtls.includes(record.ttl)) {
            setTtlCustom(true);
            setCustomTtlValue(record.ttl.toString());
        } else {
            setTtlCustom(false);
            setCustomTtlValue('');
        }
        
        setShowModal(true);
    };

    const handleDeleteRecord = (recordId) => {
        if (window.confirm('Are you sure you want to delete this DNS record?')) {
            const updatedRecords = dnsRecords.filter(record => record.id !== recordId);
            setDnsRecords(updatedRecords);
        }
    };

    const handleFormChange = (e) => {
        const { id, value } = e.target;
        
        if (id === 'ttlValue') {
            if (value === 'custom') {
                setTtlCustom(true);
                setFormData(prev => ({ ...prev, ttlValue: 300 })); // Default custom value
            } else {
                setTtlCustom(false);
                setFormData(prev => ({ ...prev, ttlValue: parseInt(value) }));
            }
        } else if (id === 'customTtl') {
            setCustomTtlValue(value);
            setFormData(prev => ({ ...prev, ttlValue: parseInt(value) || 300 }));
        } else {
            setFormData(prev => ({
                ...prev,
                [id]: id === 'priorityValue' ? parseInt(value) || 0 : value
            }));
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        
        const ttl = ttlCustom ? parseInt(customTtlValue) || 300 : formData.ttlValue;
        
        const recordData = {
            id: isEditMode ? editingRecordId : Date.now().toString(),
            type: formData.recordType,
            host: formData.hostName || '@',
            value: formData.recordValue,
            ttl: ttl,
            priority: formData.recordType === 'mx' ? formData.priorityValue : null,
            status: 'active'
        };

        if (isEditMode) {
            // Update existing record
            const updatedRecords = dnsRecords.map(record => 
                record.id === editingRecordId ? recordData : record
            );
            setDnsRecords(updatedRecords);
        } else {
            // Add new record
            setDnsRecords(prev => [...prev, recordData]);
        }

        setShowModal(false);
        setFormData({
            recordType: '',
            hostName: '',
            recordValue: '',
            ttlValue: 3600,
            priorityValue: 10
        });
        setTtlCustom(false);
        setCustomTtlValue('');
    };

    const handleCancel = () => {
        setShowModal(false);
        setFormData({
            recordType: '',
            hostName: '',
            recordValue: '',
            ttlValue: 3600,
            priorityValue: 10
        });
        setTtlCustom(false);
        setCustomTtlValue('');
    };

    const toggleRecordStatus = (recordId) => {
        setDnsRecords(prev => prev.map(record => 
            record.id === recordId 
                ? { ...record, status: record.status === 'active' ? 'inactive' : 'active' }
                : record
        ));
    };

    // Get hint text based on record type
    const getValueHint = () => {
        switch(formData.recordType) {
            case 'a': return 'Enter IPv4 address (e.g., 192.168.1.1)';
            case 'aaaa': return 'Enter IPv6 address (e.g., 2001:0db8:85a3:0000:0000:8a2e:0370:7334)';
            case 'cname': return 'Enter target domain name (e.g., example.com)';
            case 'mx': return 'Enter mail server domain (e.g., mail.example.com)';
            case 'txt': return 'Enter text data (e.g., v=spf1 include:_spf.google.com ~all)';
            case 'ns': return 'Enter nameserver domain (e.g., ns1.example.com)';
            default: return 'IP address for A records, domain for CNAME records';
        }
    };

    // Filter records based on active tab and search term
    const filteredRecords = dnsRecords.filter(record => {
        // Filter by tab
        if (activeTab !== 'all' && record.type !== activeTab) return false;
        
        // Filter by search term
        if (searchTerm) {
            const searchLower = searchTerm.toLowerCase();
            return record.host.toLowerCase().includes(searchLower) || 
                   record.value.toLowerCase().includes(searchLower) ||
                   record.type.toLowerCase().includes(searchLower);
        }
        
        return true;
    });

  useEffect(() => {
        // Check localStorage on mount
        const activePage = localStorage.getItem('activePage') || 'dashboard';
        setIsActive(activePage === 'dns');
        
        // Listen for page change events
        const handlePageChange = (e) => {
            setIsActive(e.detail.page === 'dns');
        };
        
        window.addEventListener('pageChanged', handlePageChange);
        
        return () => {
            window.removeEventListener('pageChanged', handlePageChange);
        };
    }, []);


    return (
        <>
    <div className="dns-content" id="dnsContent" style={{ display: isActive ? "block" : "none" }}>
                {/* Page Header */}
                <header className="page-header">
                    <div className="header-content">
                        <div className="breadcrumb">
                            <a href="#" data-page="dashboard">
                                Dashboard
                            </a>
                            <span className="breadcrumb-separator">›</span>
                            <span id="currentDomain">itsmystore.shop</span>
                            <span className="breadcrumb-separator">›</span>
                            <span>DNS Records</span>
                        </div>
                        <h1>DNS Records Management</h1>
                        <p className="subtitle">Manage A, AAAA, CNAME, MX, TXT, NS records</p>
                    </div>
                    <button className="btn btn-primary" id="addRecordBtn" onClick={handleAddRecord}>
                        <i className="fas fa-plus" /> Add DNS Record
                    </button>
                </header>

                {/* Domain Info Card */}
                <section className="domain-card">
                    <div className="domain-header">
                        <div className="flex items-center gap-3">
                            <h2 className="domain-name" id="dnsDomainName">
                                itsmystore.shop
                            </h2>
                            <span className="badge badge-success">Active</span>
                        </div>
                    </div>
                    <div className="domain-details">
                        <div className="detail-item">
                            <span className="detail-label">Total Records</span>
                            <span className="detail-value">{dnsRecords.length}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Active Records</span>
                            <span className="detail-value">{dnsRecords.filter(r => r.status === 'active').length}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Last Updated</span>
                            <span className="detail-value">2 hours ago</span>
                        </div>
                    </div>
                </section>

                {/* DNS Record Type Tabs */}
                <section className="tabs-container">
                    <div className="tabs-header">
                        <button 
                            className={`tab ${activeTab === 'all' ? 'active' : ''}`} 
                            onClick={() => handleTabClick('all')}
                        >
                            <i className="fas fa-list" /> All
                        </button>
                        <button 
                            className={`tab ${activeTab === 'a' ? 'active' : ''}`} 
                            onClick={() => handleTabClick('a')}
                        >
                            <span className="dns-badge dns-a">A</span> A
                        </button>
                        <button 
                            className={`tab ${activeTab === 'aaaa' ? 'active' : ''}`} 
                            onClick={() => handleTabClick('aaaa')}
                        >
                            <span className="dns-badge dns-aaaa">AAAA</span> AAAA
                        </button>
                        <button 
                            className={`tab ${activeTab === 'cname' ? 'active' : ''}`} 
                            onClick={() => handleTabClick('cname')}
                        >
                            <span className="dns-badge dns-cname">CNAME</span> CNAME
                        </button>
                        <button 
                            className={`tab ${activeTab === 'mx' ? 'active' : ''}`} 
                            onClick={() => handleTabClick('mx')}
                        >
                            <span className="dns-badge dns-mx">MX</span> MX
                        </button>
                        <button 
                            className={`tab ${activeTab === 'txt' ? 'active' : ''}`} 
                            onClick={() => handleTabClick('txt')}
                        >
                            <span className="dns-badge dns-txt">TXT</span> TXT
                        </button>
                        <button 
                            className={`tab ${activeTab === 'ns' ? 'active' : ''}`} 
                            onClick={() => handleTabClick('ns')}
                        >
                            <span className="dns-badge dns-ns">NS</span> NS
                        </button>
                    </div>
                </section>

                {/* DNS Records Table */}
                <section className="table-container">
                    <div className="table-header">
                        <div className="dns-search-container">
                            <i className="fas fa-search dns-search-icon" />
                            <input
                                type="text"
                                className="dns-search-input"
                                id="dnsSearchInput"
                                placeholder="Search records by host or value..."
                                value={searchTerm}
                                onChange={handleSearchChange}
                            />
                        </div>
                        <div className="bulk-actions">
                            <button className="btn btn-secondary btn-sm" onClick={handleSelectAll}>
                                <i className={`far ${selectedRecords.length === filteredRecords.length ? 'fa-check-square' : 'fa-square'}`} /> 
                                {selectedRecords.length === filteredRecords.length ? 'Deselect All' : 'Select All'}
                            </button>
                            <button className="btn btn-secondary btn-sm" onClick={handleExportCSV}>
                                <i className="fas fa-download" /> Export CSV
                            </button>
                            <button 
                                className="btn btn-danger btn-sm" 
                                onClick={handleBulkDelete}
                                disabled={selectedRecords.length === 0}
                            >
                                <i className="fas fa-trash" /> Delete ({selectedRecords.length})
                            </button>
                        </div>
                    </div>
                    <table className="dns-table" id="dnsTable">
                        <thead>
                            <tr>
                                <th>
                                    <input 
                                        type="checkbox" 
                                        id="dnsSelectAllCheckbox"
                                        checked={selectedRecords.length === filteredRecords.length && filteredRecords.length > 0}
                                        onChange={handleSelectAll}
                                    />
                                </th>
                                <th>Type</th>
                                <th>Host</th>
                                <th>Value / Target</th>
                                <th>TTL</th>
                                <th>Priority</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="dnsTableBody">
                            {filteredRecords.map(record => (
                                <tr key={record.id} className={record.status === 'inactive' ? 'record-inactive' : ''}>
                                    <td>
                                        <input 
                                            type="checkbox" 
                                            checked={selectedRecords.includes(record.id)}
                                            onChange={() => handleCheckboxChange(record.id)}
                                        />
                                    </td>
                                    <td>
                                        <span className={`dns-badge dns-${record.type}`}>
                                            {record.type.toUpperCase()}
                                        </span>
                                    </td>
                                    <td>
                                        {record.host === '@' ? '@' : `${record.host}.itsmystore.shop`}
                                    </td>
                                    <td className="record-value">
                                        {record.value}
                                    </td>
                                    <td>
                                        <span className="ttl-badge">
                                            {record.ttl} sec
                                        </span>
                                    </td>
                                    <td>
                                        {record.priority ? (
                                            <span className="priority-badge">{record.priority}</span>
                                        ) : '—'}
                                    </td>
 <td data-label="Actions">
                    <div className="action-buttons">                                        <button 
                        className="btn btn-secondary btn-icon edit-zone-btn"
                                            onClick={() => handleEditRecord(record)}
                                            title="Edit"
                                        >
                                            <i className="fas fa-edit" />
                                        </button>
                                        
                                        <button 
                        className="btn btn-secondary btn-icon delete-zone-btn"
                                            onClick={() => handleDeleteRecord(record.id)}
                                            title="Delete"
                                        >
                                            <i className="fas fa-trash" />
                                        </button>
                                    </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredRecords.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="no-data">
                                        <i className="fas fa-inbox"></i>
                                        <p>No DNS records found. {searchTerm ? 'Try a different search.' : 'Click "Add DNS Record" to create one.'}</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </section>

                {/* DNS Information & Safety Card */}
                <section className="info-card">
                    <div className="info-header">
                        <i className="fas fa-info-circle info-icon" />
                        <h3>DNS Information &amp; Safety</h3>
                    </div>
                    <p className="mb-4">
                        DNS changes may take up to 24–48 hours to propagate globally. During this
                        time, some users may still see the old DNS records.
                    </p>
                    <div className="info-tips">
                        <div className="info-tip">
                            <i className="fas fa-exclamation-triangle"></i>
                            <span>Never delete NS records unless you know what you're doing</span>
                        </div>
                        <div className="info-tip">
                            <i className="fas fa-clock"></i>
                            <span>Lower TTL values allow faster updates but increase server load</span>
                        </div>
                    </div>
                </section>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay active" id="recordModal">
                    <div className="modal">
                        <div className="modal-header">
                            <h3 id="modalTitle">{isEditMode ? 'Edit DNS Record' : 'Add DNS Record'}</h3>
                            <button className="modal-close" onClick={handleCancel}>
                                <i className="fas fa-times" />
                            </button>
                        </div>
                        <div className="modal-body">
                            <form id="recordForm" onSubmit={handleFormSubmit}>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="recordType">
                                        Record Type
                                    </label>
                                    <select 
                                        className="form-control" 
                                        id="recordType" 
                                        required
                                        value={formData.recordType}
                                        onChange={handleFormChange}
                                    >
                                        <option value="">Select a record type</option>
                                        <option value="a">A (Address)</option>
                                        <option value="aaaa">AAAA (IPv6 Address)</option>
                                        <option value="cname">CNAME (Canonical Name)</option>
                                        <option value="mx">MX (Mail Exchange)</option>
                                        <option value="txt">TXT (Text)</option>
                                        <option value="ns">NS (Name Server)</option>
                                    </select>
                                    <span className="form-hint">
                                        Select the type of DNS record you want to create
                                    </span>
                                </div>
                                
                                <div className="form-group">
                                    <label className="form-label" htmlFor="hostName">
                                        Host / Name
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="hostName"
                                        placeholder="e.g., www or @ for root domain"
                                        value={formData.hostName}
                                        onChange={handleFormChange}
                                        required
                                    />
                                    <span className="form-hint">
                                        Leave blank or use @ for the root domain (itsmystore.shop)
                                    </span>
                                </div>
                                
                                <div className="form-group">
                                    <label className="form-label" htmlFor="recordValue">
                                        Value / Target
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="recordValue"
                                        placeholder={(() => {
                                            switch(formData.recordType) {
                                                case 'a': return 'e.g., 192.168.1.1';
                                                case 'aaaa': return 'e.g., 2001:0db8:85a3:0000:0000:8a2e:0370:7334';
                                                case 'cname': return 'e.g., example.com';
                                                case 'mx': return 'e.g., mail.example.com';
                                                case 'txt': return 'e.g., v=spf1 include:_spf.google.com ~all';
                                                case 'ns': return 'e.g., ns1.example.com';
                                                default: return 'e.g., 192.168.1.1 or example.com';
                                            }
                                        })()}
                                        value={formData.recordValue}
                                        onChange={handleFormChange}
                                        required
                                    />
                                    <span className="form-hint">
                                        {getValueHint()}
                                    </span>
                                </div>
                                
                                <div className="form-group">
                                    <label className="form-label" htmlFor="ttlValue">
                                        TTL (Time To Live)
                                    </label>
                                    <select 
                                        className="form-control" 
                                        id="ttlValue"
                                        value={ttlCustom ? 'custom' : formData.ttlValue.toString()}
                                        onChange={handleFormChange}
                                    >
                                        <option value="300">5 minutes (300)</option>
                                        <option value="3600">1 hour (3600)</option>
                                        <option value="7200">2 hours (7200)</option>
                                        <option value="14400">4 hours (14400)</option>
                                        <option value="86400">1 day (86400)</option>
                                        <option value="custom">Custom</option>
                                    </select>
                                    {ttlCustom && (
                                        <div className="custom-ttl-input" style={{ marginTop: '10px' }}>
                                            <input
                                                type="number"
                                                className="form-control"
                                                id="customTtl"
                                                placeholder="Enter custom TTL in seconds"
                                                value={customTtlValue}
                                                onChange={handleFormChange}
                                                min="60"
                                                max="2147483647"
                                            />
                                        </div>
                                    )}
                                    <span className="form-hint">
                                        How long DNS resolvers should cache this record
                                    </span>
                                </div>
                                
                                <div 
                                    className={`form-group ${formData.recordType === 'mx' ? '' : 'hidden'}`} 
                                    id="priorityGroup"
                                >
                                    <label className="form-label" htmlFor="priorityValue">
                                        Priority
                                    </label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        id="priorityValue"
                                        min={0}
                                        max={65535}
                                        value={formData.priorityValue}
                                        onChange={handleFormChange}
                                    />
                                    <span className="form-hint">
                                        Lower values have higher priority (for MX records)
                                    </span>
                                </div>
                                
                                <div className="form-actions">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={handleCancel}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        {isEditMode ? 'Update Record' : 'Save Record'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default DNS;