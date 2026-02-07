import React, { useState, useEffect } from "react";

function Zones() {
  const [isActive, setIsActive] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [selectedZones, setSelectedZones] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [zones, setZones] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    zoneType: "",
    domainName: "",
    ipAddress: "",
    serverType: "",
    fileLocation: "",
    allowUpdate: "none",
  });
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingZoneId, setEditingZoneId] = useState(null);

  useEffect(() => {
    // Check localStorage on mount
    const activePage = localStorage.getItem("activePage") || "dashboard";
    setIsActive(activePage === "zones");

    // Load zones from localStorage or initialize with sample data
    const savedZones = localStorage.getItem("dnsZones");
    if (savedZones) {
      setZones(JSON.parse(savedZones));
    } else {
      // Initialize with sample data
      const sampleZones = [
        {
          id: "1",
          name: "example.com",
          type: "forward",
          serverType: "master",
          fileLocation: "/etc/bind/zones/example.com.db",
          allowUpdate: "localhost",
          status: "active",
          ipRange: "",
        },
        {
          id: "2",
          name: "192.168.1.0/24",
          type: "reverse",
          serverType: "master",
          fileLocation: "/etc/bind/zones/1.168.192.in-addr.arpa.db",
          allowUpdate: "none",
          status: "active",
          ipRange: "192.168.1.0-192.168.1.255",
        },
        {
          id: "3",
          name: "testdomain.local",
          type: "forward",
          serverType: "slave",
          fileLocation: "/etc/bind/zones/testdomain.local.db",
          allowUpdate: "subnet",
          status: "inactive",
          ipRange: "",
        },
      ];
      setZones(sampleZones);
      localStorage.setItem("dnsZones", JSON.stringify(sampleZones));
    }

    // Listen for page change events
    const handlePageChange = (e) => {
      setIsActive(e.detail.page === "zones");
    };

    window.addEventListener("pageChanged", handlePageChange);

    return () => {
      window.removeEventListener("pageChanged", handlePageChange);
    };
  }, []);

  // Save zones to localStorage whenever they change
  useEffect(() => {
    if (zones.length > 0) {
      localStorage.setItem("dnsZones", JSON.stringify(zones));
    }
  }, [zones]);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleCheckboxChange = (zoneId) => {
    setSelectedZones((prev) => {
      if (prev.includes(zoneId)) {
        return prev.filter((id) => id !== zoneId);
      } else {
        return [...prev, zoneId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedZones.length === filteredZones.length) {
      setSelectedZones([]);
    } else {
      setSelectedZones(filteredZones.map((zone) => zone.id));
    }
  };

  const handleBulkDelete = () => {
    if (selectedZones.length === 0) return;

    if (
      window.confirm(
        `Are you sure you want to delete ${selectedZones.length} zone(s)?`,
      )
    ) {
      const updatedZones = zones.filter(
        (zone) => !selectedZones.includes(zone.id),
      );
      setZones(updatedZones);
      setSelectedZones([]);
    }
  };

  const handleAddZone = () => {
    setIsEditMode(false);
    setEditingZoneId(null);
    setFormData({
      zoneType: "",
      domainName: "",
      ipAddress: "",
      serverType: "",
      fileLocation: "",
      allowUpdate: "none",
    });
    setShowModal(true);
  };

  const handleEditZone = (zone) => {
    setIsEditMode(true);
    setEditingZoneId(zone.id);
    setFormData({
      zoneType: zone.type,
      domainName: zone.type === "forward" ? zone.name : "",
      ipAddress: zone.type === "reverse" ? zone.name : "",
      serverType: zone.serverType,
      fileLocation: zone.fileLocation,
      allowUpdate: zone.allowUpdate,
    });
    setShowModal(true);
  };

  const handleDeleteZone = (zoneId) => {
    if (window.confirm("Are you sure you want to delete this zone?")) {
      const updatedZones = zones.filter((zone) => zone.id !== zoneId);
      setZones(updatedZones);
    }
  };

  const handleFormChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    const zoneData = {
      id: isEditMode ? editingZoneId : Date.now().toString(),
      name:
        formData.zoneType === "forward"
          ? formData.domainName
          : formData.ipAddress,
      type: formData.zoneType,
      serverType: formData.serverType,
      fileLocation: formData.fileLocation,
      allowUpdate: formData.allowUpdate,
      status: "active",
      ipRange: formData.zoneType === "reverse" ? formData.ipAddress : "",
    };

    if (isEditMode) {
      // Update existing zone
      const updatedZones = zones.map((zone) =>
        zone.id === editingZoneId ? zoneData : zone,
      );
      setZones(updatedZones);
    } else {
      // Add new zone
      setZones((prev) => [...prev, zoneData]);
    }

    setShowModal(false);
    setFormData({
      zoneType: "",
      domainName: "",
      ipAddress: "",
      serverType: "",
      fileLocation: "",
      allowUpdate: "none",
    });
  };

  const handleCancel = () => {
    setShowModal(false);
    setFormData({
      zoneType: "",
      domainName: "",
      ipAddress: "",
      serverType: "",
      fileLocation: "",
      allowUpdate: "none",
    });
  };

  const toggleZoneStatus = (zoneId) => {
    setZones((prev) =>
      prev.map((zone) =>
        zone.id === zoneId
          ? {
              ...zone,
              status: zone.status === "active" ? "inactive" : "active",
            }
          : zone,
      ),
    );
  };

  // Filter zones based on active tab and search term
  const filteredZones = zones.filter((zone) => {
    // Filter by tab
    if (activeTab !== "all" && zone.type !== activeTab) return false;

    // Filter by search term
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        zone.name.toLowerCase().includes(searchLower) ||
        (zone.ipRange && zone.ipRange.toLowerCase().includes(searchLower))
      );
    }

    return true;
  });

  // if (!isActive) return null;

  useEffect(() => {
    // Check localStorage on mount
    const activePage = localStorage.getItem("activePage") || "dashboard";
    console.log("activePage", activePage);
    setIsActive(activePage === "zones");

    // Listen for page change events
    const handlePageChange = (e) => {
      setIsActive(e.detail.page === "zones");
    };

    window.addEventListener("pageChanged", handlePageChange);

    return () => {
      window.removeEventListener("pageChanged", handlePageChange);
    };
  }, []);

  return (
    <>
      <div
        className="zones-content"
        id="zonesContent"
        style={{ display: isActive ? "block" : "none" }}
      >
        {/* Page Header */}
        <header className="page-header">
          <div className="header-content">
            <div className="breadcrumb">
              <a href="#" data-page="dashboard">
                Dashboard
              </a>
              <span className="breadcrumb-separator">›</span>
              <span>Zones Management</span>
            </div>
            <h1>DNS Zones Management</h1>
            <p className="subtitle">Manage forward and reverse DNS zones</p>
          </div>
          <button
            className="btn btn-primary"
            id="addZoneBtn"
            onClick={handleAddZone}
          >
            <i className="fas fa-plus" /> Add Zone
          </button>
        </header>

        {/* Zones Type Tabs */}
        <section className="tabs-container">
          <div className="tabs-header">
            <button
              className={`tab ${activeTab === "all" ? "active" : ""}`}
              onClick={() => handleTabClick("all")}
            >
              <i className="fas fa-list" /> All Zones
            </button>
            <button
              className={`tab ${activeTab === "forward" ? "active" : ""}`}
              onClick={() => handleTabClick("forward")}
            >
              <span className="zone-badge zone-forward">Forward</span> Forward
              Zones
            </button>
            <button
              className={`tab ${activeTab === "reverse" ? "active" : ""}`}
              onClick={() => handleTabClick("reverse")}
            >
              <span className="zone-badge zone-reverse">Reverse</span> Reverse
              Zones
            </button>
          </div>
        </section>

        {/* Zones Table */}
        <section className="table-container">
          <div className="table-header">
            <div className="dns-search-container">
              <i className="fas fa-search dns-search-icon" />
              <input
                type="text"
                className="dns-search-input"
                id="zonesSearchInput"
                placeholder="Search zones by name or IP..."
                value={searchTerm}
                onChange={handleSearchChange}
              />
            </div>
            <div className="bulk-actions">
              <button
                className="btn btn-secondary btn-sm"
                onClick={handleSelectAll}
              >
                <i
                  className={`far ${selectedZones.length === filteredZones.length ? "fa-check-square" : "fa-square"}`}
                />
                {selectedZones.length === filteredZones.length
                  ? "Deselect All"
                  : "Select All"}
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={handleBulkDelete}
                disabled={selectedZones.length === 0}
              >
                <i className="fas fa-trash" /> Delete ({selectedZones.length})
              </button>
            </div>
          </div>
          <table className="zones-table" id="zonesTable">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    id="zonesSelectAllCheckbox"
                    checked={
                      selectedZones.length === filteredZones.length &&
                      filteredZones.length > 0
                    }
                    onChange={handleSelectAll}
                  />
                </th>
                <th>Zone Name / IP</th>
                <th>Type</th>
                <th>Server Type</th>
                <th>File Location</th>
                <th>Allow Update</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="zonesTableBody">
              {filteredZones.map((zone) => (
                <tr key={zone.id}>
                  <td data-label="Select">
                    <input
                      type="checkbox"
                      checked={selectedZones.includes(zone.id)}
                      onChange={() => handleCheckboxChange(zone.id)}
                    />
                  </td>
                  <td data-label="Zone">{zone.name}</td>
                  <td data-label="Type">
                    <span
                      className={`zone-badge ${zone.type === "forward" ? "zone-forward" : "zone-reverse"}`}
                    >
                      {zone.type === "forward" ? "Forward" : "Reverse"}
                    </span>
                  </td>
                  <td data-label="Server Type">
                    <span
                      className={`zone-badge ${zone.serverType === "master" ? "zone-master" : "zone-slave"}`}
                    >
                      {zone.serverType.charAt(0).toUpperCase() +
                        zone.serverType.slice(1)}
                    </span>
                  </td>
                  <td data-label="File">{zone.fileLocation}</td>
                  <td data-label="Allow Update">
                    <span
                      className={`badge ${
                        !zone.allowUpdate || zone.allowUpdate === "none"
                          ? "badge-error"
                          : "badge-success"
                      }`}
                    >
                      {" "}
                      {zone.allowUpdate.charAt(0).toUpperCase() +
                        zone.allowUpdate.slice(1)}
                    </span>
                  </td>
                  <td data-label="Status">
                    <span className={`status-badge status-${zone.status}`}>
                      {zone.status.charAt(0).toUpperCase() +
                        zone.status.slice(1)}
                    </span>
                  </td>
                  <td data-label="Actions">
                    <div className="action-buttons">
                      <button
                        className="btn btn-secondary btn-icon edit-zone-btn"
                        onClick={() => handleEditZone(zone)}
                        title="Edit"
                      >
                        <i className="fas fa-edit" />
                      </button>
                      <button
                        className="btn btn-secondary btn-icon delete-zone-btn"
                        onClick={() => handleDeleteZone(zone.id)}
                        title="Delete"
                      >
                        <i className="fas fa-trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredZones.length === 0 && (
                <tr>
                  <td colSpan="8" className="no-data">
                    <i className="fas fa-inbox"></i>
                    <p>
                      No zones found.{" "}
                      {searchTerm
                        ? "Try a different search."
                        : 'Click "Add Zone" to create one.'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay active" id="zoneModal">
          <div className="modal">
            <div className="modal-header">
              <h3 id="zoneModalTitle">
                {isEditMode ? "Edit Zone" : "Add Zone"}
              </h3>
              <button
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                <i className="fas fa-times" />
              </button>
            </div>
            <div className="modal-body">
              <form id="zoneForm" onSubmit={handleFormSubmit}>
<div className="form-group">
  <label className="form-label" htmlFor="zoneType">
    Zone Type
  </label>
  <select
    className="form-control"
    id="zoneType"
    required
    value={formData.zoneType}
    onChange={handleFormChange}
  >
    <option value="">Select zone type</option>
    <option value="forward">Forward Zone</option>
    <option value="reverse">Reverse Zone</option>
  </select>
  <span className="form-hint">
    Forward zones map names to IPs, reverse zones map IPs to names
  </span>
</div>

<div
  className={`form-group ${formData.zoneType === "forward" ? "" : "hidden"}`}
  id="domainNameGroup"
>
  <label className="form-label" htmlFor="domainName">
    Domain Name
  </label>
  <input
    type="text"
    className="form-control"
    id="domainName"
    placeholder="e.g., example.com"
    value={formData.domainName}
    onChange={handleFormChange}
    required={formData.zoneType === "forward"}
  />
  <span className="form-hint">
    Enter the domain name for the forward zone
  </span>
</div>

<div
  className={`form-group ${formData.zoneType === "reverse" ? "" : "hidden"}`}
  id="ipAddressGroup"
>
  <label className="form-label" htmlFor="ipAddress">
    IP Address
  </label>
  <input
    type="text"
    className="form-control"
    id="ipAddress"
    placeholder="e.g., 192.168.1.0/24"
    value={formData.ipAddress}
    onChange={handleFormChange}
    required={formData.zoneType === "reverse"}
  />
  <span className="form-hint">
    Enter the IP network for the reverse zone (e.g., 192.168.1.0/24)
  </span>
</div>
                <div className="form-group">
                  <label className="form-label" htmlFor="serverType">
                    Server Type
                  </label>
                  <select
                    className="form-control"
                    id="serverType"
                    required
                    value={formData.serverType}
                    onChange={handleFormChange}
                  >
                    <option value="">Select server type</option>
                    <option value="master">Master</option>
                    <option value="slave">Slave</option>
                  </select>
                  <span className="form-hint">
                    Master zones are authoritative, slave zones are replicas
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="fileLocation">
                    File Location
                  </label>
                  <div className="file-input-wrapper">
                    <input
                      type="text"
                      className="file-input"
                      id="fileLocation"
                      placeholder="e.g., /etc/bind/zones/example.com.db"
                      required
                      value={formData.fileLocation}
                      onChange={handleFormChange}
                    />
                    <button
                      type="button"
                      className="file-browse-btn"
                      onClick={() => {
                        // In a real app, this would open a file dialog
                        alert("File browser would open here in a desktop app");
                      }}
                    >
                      <i className="fas fa-folder-open" /> Browse
                    </button>
                  </div>
                  <span className="form-hint">
                    Path to the zone file on the server
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="allowUpdate">
                    Allow Update
                  </label>
                  <select
                    className="form-control"
                    id="allowUpdate"
                    value={formData.allowUpdate}
                    onChange={handleFormChange}
                  >
                    <option value="none">None</option>
                    <option value="localhost">Localhost Only</option>
                    <option value="subnet">Local Subnet</option>
                    <option value="specific">Specific IPs</option>
                  </select>
                  <span className="form-hint">
                    Control who can dynamically update this zone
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
                    {isEditMode ? "Update Zone" : "Save Zone"}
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

export default Zones;
