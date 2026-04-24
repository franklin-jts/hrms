import React, { useState, useMemo } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { 
  FaSearch, 
  FaPlus, 
  FaEye, 
  FaEdit, 
  FaTrash, 
  FaCheck, 
  FaTimes, 
  FaFileExcel, 
  FaFileDownload, 
  FaCheckDouble, 
  FaGift, 
  FaHandHoldingUsd, 
  FaClock, 
  FaUndoAlt,
  FaFileInvoiceDollar, 
  FaExclamationTriangle, 
  FaUserCircle, 
  FaBell, 
  FaLayerGroup, 
  FaChevronRight, 
  FaCloudUploadAlt, 
  FaSave, 
  FaPaperPlane, 
  FaMinus, 
  FaTrophy, 
  FaChartLine, 
  FaCheckCircle, 
  FaExclamationCircle,
  FaPlusCircle,
  FaMinusCircle,
  FaFloppyDisk
} from 'react-icons/fa';
import './IncentivesAdvances.css';

const IncentivesAdvances = () => {
  const user = JSON.parse(localStorage.getItem('user_data')) || {};

  // ==================== State Management ====================
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('April 2026');
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedDesignation, setSelectedDesignation] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedRows, setSelectedRows] = useState([]);
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedEntryType, setSelectedEntryType] = useState('incentive');
  const [selectedEmployeeForEntry, setSelectedEmployeeForEntry] = useState(null);
  const [employeeSearchTerm, setEmployeeSearchTerm] = useState('');
  
  // Form data for different entry types
  const [incentiveData, setIncentiveData] = useState({
    category: 'Performance',
    amount: '',
    effectiveMonth: 'April 2026',
    recurring: 'One Time',
    taxable: true,
    description: '',
  });
  
  const [advanceData, setAdvanceData] = useState({
    category: 'Salary Advance',
    amount: '',
    disbursementDate: new Date().toISOString().split('T')[0],
    recoveryStartMonth: 'May 2026',
    recoveryMethod: 'emi',
    installments: '5',
    allowEarlyClosure: true,
    approvalRequired: true,
    notes: '',
  });
  
  const [bonusData, setBonusData] = useState({
    type: 'Festival Bonus',
    amount: '',
    effectiveMonth: 'April 2026',
    notes: '',
  });
  
  const [deductionData, setDeductionData] = useState({
    type: 'Asset Damage',
    amount: '',
    recoveryMode: 'Current Payroll (Full)',
    remarks: '',
  });
  
  const [recoveryData, setRecoveryData] = useState({
    advanceCase: '',
    recoveryAmount: '',
  });
  
  const [internalComments, setInternalComments] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  
  // Table data - mock data matching the design
  const [transactions, setTransactions] = useState([
    {
      id: 1,
      employee: { name: 'Sarah Jenkins', id: 'EMP-2401', avatar: 'https://randomuser.me/api/portraits/women/68.jpg', department: 'Engineering' },
      entryType: 'incentive',
      reason: 'Attendance Bonus',
      amount: 3000,
      recoveryPlan: '—',
      date: 'Apr 18, 2026',
      createdBy: 'HR Team',
      status: 'approved',
      payrollMonth: 'Apr 2026',
    },
    {
      id: 2,
      employee: { name: 'Raj Kumar', id: 'EMP-3102', avatar: 'https://randomuser.me/api/portraits/men/32.jpg', department: 'Marketing' },
      entryType: 'advance',
      reason: 'Emergency Need',
      amount: 10000,
      recoveryPlan: '₹2,000 × 5m',
      date: 'Apr 15, 2026',
      createdBy: 'Manager',
      status: 'pending',
      payrollMonth: 'May 2026',
    },
    {
      id: 3,
      employee: { name: 'Emma Wilson', id: 'EMP-2945', avatar: 'https://randomuser.me/api/portraits/women/45.jpg', department: 'Operations' },
      entryType: 'bonus',
      reason: 'Project Completion',
      amount: 7500,
      recoveryPlan: '—',
      date: 'Apr 20, 2026',
      createdBy: 'Director',
      status: 'approved',
      payrollMonth: 'Apr 2026',
    },
    {
      id: 4,
      employee: { name: 'David Park', id: 'EMP-1567', avatar: 'https://randomuser.me/api/portraits/men/55.jpg', department: 'Finance' },
      entryType: 'deduction',
      reason: 'Asset Damage',
      amount: 1200,
      recoveryPlan: 'Single',
      date: 'Apr 12, 2026',
      createdBy: 'Admin',
      status: 'processed',
      payrollMonth: 'Apr 2026',
    },
    {
      id: 5,
      employee: { name: 'Marcus Chen', id: 'EMP-1823', avatar: 'https://randomuser.me/api/portraits/men/22.jpg', department: 'Sales' },
      entryType: 'incentive',
      reason: 'Sales Target Achievement',
      amount: 15000,
      recoveryPlan: '—',
      date: 'Apr 22, 2026',
      createdBy: 'Sales Head',
      status: 'approved',
      payrollMonth: 'Apr 2026',
    },
    {
      id: 6,
      employee: { name: 'Priya Sharma', id: 'EMP-4521', avatar: 'https://randomuser.me/api/portraits/women/89.jpg', department: 'HR' },
      entryType: 'recovery',
      reason: 'Advance Recovery',
      amount: 2500,
      recoveryPlan: '3 of 6',
      date: 'Apr 01, 2026',
      createdBy: 'System',
      status: 'processed',
      payrollMonth: 'Apr 2026',
    },
  ]);
  
  // Available employees list (mock)
  const employeesList = [
    { id: 'EMP-2401', name: 'Sarah Jenkins', department: 'Engineering', designation: 'Sr. Engineer', branch: 'Bangalore', grossSalary: 45000, avatar: 'https://randomuser.me/api/portraits/women/68.jpg' },
    { id: 'EMP-3102', name: 'Raj Kumar', department: 'Marketing', designation: 'Manager', branch: 'Mumbai', grossSalary: 55000, avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
    { id: 'EMP-2945', name: 'Emma Wilson', department: 'Operations', designation: 'Executive', branch: 'Bangalore', grossSalary: 38000, avatar: 'https://randomuser.me/api/portraits/women/45.jpg' },
    { id: 'EMP-1567', name: 'David Park', department: 'Finance', designation: 'Accountant', branch: 'Delhi', grossSalary: 42000, avatar: 'https://randomuser.me/api/portraits/men/55.jpg' },
    { id: 'EMP-1823', name: 'Marcus Chen', department: 'Sales', designation: 'Manager', branch: 'Mumbai', grossSalary: 65000, avatar: 'https://randomuser.me/api/portraits/men/22.jpg' },
    { id: 'EMP-4521', name: 'Priya Sharma', department: 'HR', designation: 'Executive', branch: 'Bangalore', grossSalary: 35000, avatar: 'https://randomuser.me/api/portraits/women/89.jpg' },
  ];
  
  // Filtered employees for search
  const filteredEmployees = employeesList.filter(emp =>
    emp.name.toLowerCase().includes(employeeSearchTerm.toLowerCase()) ||
    emp.id.toLowerCase().includes(employeeSearchTerm.toLowerCase())
  );
  
  // Filtered transactions based on tabs and search
  const filteredTransactions = useMemo(() => {
    let filtered = transactions;
    
    if (activeTab !== 'all') {
      filtered = filtered.filter(t => t.entryType === activeTab);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(t =>
        t.employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.employee.id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(t => t.status === selectedStatus);
    }
    
    return filtered;
  }, [transactions, activeTab, searchQuery, selectedStatus]);
  
  // KPI Calculations
  const kpis = useMemo(() => {
    const totalIncentives = transactions.filter(t => t.entryType === 'incentive' || t.entryType === 'bonus').reduce((sum, t) => sum + t.amount, 0);
    const totalAdvances = transactions.filter(t => t.entryType === 'advance').reduce((sum, t) => sum + t.amount, 0);
    const pendingApprovals = transactions.filter(t => t.status === 'pending').length;
    const totalRecoveries = transactions.filter(t => t.entryType === 'recovery').reduce((sum, t) => sum + t.amount, 0);
    const activeAdvances = transactions.filter(t => t.entryType === 'advance' && t.status !== 'recovered').length;
    const exceptions = transactions.filter(t => t.status === 'rejected').length;
    
    return { totalIncentives, totalAdvances, pendingApprovals, totalRecoveries, activeAdvances, exceptions };
  }, [transactions]);
  
  // EMI Preview
  const emiPreview = useMemo(() => {
    const amount = parseFloat(advanceData.amount) || 0;
    const installments = parseInt(advanceData.installments) || 1;
    return installments > 0 ? amount / installments : 0;
  }, [advanceData.amount, advanceData.installments]);
  
  // Selected employee details
  const selectedEmployeeDetails = selectedEmployeeForEntry || employeesList[0];
  
  // Net impact calculation
  const netImpact = useMemo(() => {
    if (!selectedEmployeeForEntry) return { currentNet: 0, newAmount: 0, projectedNet: 0 };
    
    const currentGross = selectedEmployeeForEntry.grossSalary || 45000;
    const existingDeductions = 2500;
    const currentNet = currentGross - existingDeductions;
    
    let newAmount = 0;
    if (selectedEntryType === 'incentive' || selectedEntryType === 'bonus') {
      newAmount = parseFloat(selectedEntryType === 'incentive' ? incentiveData.amount : bonusData.amount) || 0;
    } else if (selectedEntryType === 'advance' && advanceData.recoveryMethod === 'emi') {
      newAmount = -emiPreview;
    } else if (selectedEntryType === 'deduction') {
      newAmount = -(parseFloat(deductionData.amount) || 0);
    } else if (selectedEntryType === 'recovery') {
      newAmount = -(parseFloat(recoveryData.recoveryAmount) || 0);
    }
    
    return {
      currentNet,
      newAmount,
      projectedNet: currentNet + newAmount,
    };
  }, [selectedEmployeeForEntry, selectedEntryType, incentiveData.amount, bonusData.amount, advanceData.recoveryMethod, emiPreview, deductionData.amount, recoveryData.recoveryAmount]);
  
  // Handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedRows(filteredTransactions.map(t => t.id));
    } else {
      setSelectedRows([]);
    }
  };
  
  const handleRowSelect = (id) => {
    setSelectedRows(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };
  
  const handleAddEntry = () => {
    setShowAddModal(true);
    setSelectedEntryType('incentive');
    setSelectedEmployeeForEntry(null);
    setEmployeeSearchTerm('');
    setIncentiveData({
      category: 'Performance',
      amount: '',
      effectiveMonth: 'April 2026',
      recurring: 'One Time',
      taxable: true,
      description: '',
    });
    setAdvanceData({
      category: 'Salary Advance',
      amount: '',
      disbursementDate: new Date().toISOString().split('T')[0],
      recoveryStartMonth: 'May 2026',
      recoveryMethod: 'emi',
      installments: '5',
      allowEarlyClosure: true,
      approvalRequired: true,
      notes: '',
    });
    setInternalComments('');
    setUploadedFile(null);
  };
  
  const handleSubmitEntry = () => {
    if (!selectedEmployeeForEntry) {
      toast.error('Please select an employee');
      return;
    }
    
    let newEntry = {
      id: transactions.length + 1,
      employee: selectedEmployeeForEntry,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      createdBy: user.name || 'HR Team',
      status: 'pending',
      payrollMonth: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    };
    
    switch (selectedEntryType) {
      case 'incentive':
        if (!incentiveData.amount) {
          toast.error('Please enter incentive amount');
          return;
        }
        newEntry = {
          ...newEntry,
          entryType: 'incentive',
          reason: incentiveData.category,
          amount: parseFloat(incentiveData.amount),
          recoveryPlan: '—',
        };
        break;
      case 'advance':
        if (!advanceData.amount) {
          toast.error('Please enter advance amount');
          return;
        }
        newEntry = {
          ...newEntry,
          entryType: 'advance',
          reason: advanceData.category,
          amount: parseFloat(advanceData.amount),
          recoveryPlan: advanceData.recoveryMethod === 'emi' ? `₹${emiPreview.toFixed(0)} × ${advanceData.installments}m` : 'Full Next Salary',
        };
        break;
      case 'bonus':
        if (!bonusData.amount) {
          toast.error('Please enter bonus amount');
          return;
        }
        newEntry = {
          ...newEntry,
          entryType: 'bonus',
          reason: bonusData.type,
          amount: parseFloat(bonusData.amount),
          recoveryPlan: '—',
        };
        break;
      case 'deduction':
        if (!deductionData.amount) {
          toast.error('Please enter deduction amount');
          return;
        }
        newEntry = {
          ...newEntry,
          entryType: 'deduction',
          reason: deductionData.type,
          amount: parseFloat(deductionData.amount),
          recoveryPlan: deductionData.recoveryMode === 'Installments' ? 'Installments' : 'Single',
        };
        break;
      case 'recovery':
        if (!recoveryData.recoveryAmount) {
          toast.error('Please enter recovery amount');
          return;
        }
        newEntry = {
          ...newEntry,
          entryType: 'recovery',
          reason: 'Advance Recovery',
          amount: parseFloat(recoveryData.recoveryAmount),
          recoveryPlan: 'Partial',
        };
        break;
      default:
        break;
    }
    
    setTransactions(prev => [newEntry, ...prev]);
    setShowAddModal(false);
    toast.success('Entry submitted successfully!');
  };
  
  const getStatusChipClass = (status) => {
    switch (status) {
      case 'approved': return 'status-approved';
      case 'pending': return 'status-pending';
      case 'processed': return 'status-processed';
      case 'recovered': return 'status-recovered';
      case 'rejected': return 'status-rejected';
      default: return 'status-pending';
    }
  };
  
  const getTypeBadgeClass = (type) => {
    switch (type) {
      case 'incentive': return 'type-incentive';
      case 'advance': return 'type-advance';
      case 'recovery': return 'type-recovery';
      case 'bonus': return 'type-bonus';
      case 'deduction': return 'type-deduction';
      default: return 'type-incentive';
    }
  };
  
  const getTypeIcon = (type) => {
    switch (type) {
      case 'incentive': return <FaGift className="text-xs" />;
      case 'advance': return <FaHandHoldingUsd className="text-xs" />;
      case 'bonus': return <FaTrophy className="text-xs" />;
      case 'deduction': return <FaMinus className="text-xs" />;
      case 'recovery': return <FaUndoAlt className="text-xs" />;
      default: return <FaGift className="text-xs" />;
    }
  };
  
  const getStatusText = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };
  
  return (
    <div className="incentives-advances-container">
      <ToastContainer position="top-right" autoClose={2000} />
      
      {/* Main Content */}
      <main className="main-content">
        {/* Page Header */}
        <header className="page-header">
          <div>
            <h1 className="page-title">Incentives & Advances Center</h1>
            <p className="page-subtitle">Manage additions, recoveries, and employee adjustments before payroll run • April 2026</p>
          </div>
        </header>
        
        {/* Filter & Action Bar */}
        <section className="filter-bar">
          <div className="filter-controls">
            <select className="filter-select" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
              <option>April 2026</option>
              <option>March 2026</option>
              <option>February 2026</option>
            </select>
            <select className="filter-select" value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)}>
              <option value="all">All Branches</option>
              <option>Bangalore HQ</option>
              <option>Mumbai Office</option>
              <option>Delhi Branch</option>
            </select>
            <select className="filter-select" value={selectedDepartment} onChange={(e) => setSelectedDepartment(e.target.value)}>
              <option value="all">All Departments</option>
              <option>Engineering</option>
              <option>Sales</option>
              <option>Marketing</option>
            </select>
            <select className="filter-select" value={selectedDesignation} onChange={(e) => setSelectedDesignation(e.target.value)}>
              <option value="all">All Designations</option>
              <option>Engineer</option>
              <option>Manager</option>
              <option>Executive</option>
            </select>
            <select className="filter-select" value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
              <option value="all">All Status</option>
              <option>Pending</option>
              <option>Approved</option>
              <option>Processed</option>
              <option>Recovered</option>
              <option>Rejected</option>
            </select>
            <div className="search-input-wrapper">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search employee..."
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="action-buttons">
            <button className="btn-ghost"><FaFileExcel className="mr-2" /> Import Excel</button>
            <button className="btn-ghost"><FaFileDownload className="mr-2" /> Export Report</button>
            <button className="btn-secondary"><FaCheckDouble className="mr-2" /> Bulk Approve</button>
            <button className="btn-primary" onClick={handleAddEntry}><FaPlus className="mr-2" /> Add New Entry</button>
          </div>
        </section>
        
        {/* KPI Cards */}
        <section className="kpi-grid">
          <div className="kpi-card kpi-success">
            <div className="kpi-icon">
              <FaGift />
            </div>
            <div className="kpi-value">₹{(kpis.totalIncentives / 1000).toFixed(1)}L</div>
            <div className="kpi-label">Total Incentives</div>
          </div>
          <div className="kpi-card kpi-warning">
            <div className="kpi-icon">
              <FaHandHoldingUsd />
            </div>
            <div className="kpi-value">₹{(kpis.totalAdvances / 1000).toFixed(1)}L</div>
            <div className="kpi-label">Advances Issued</div>
          </div>
          <div className="kpi-card kpi-accent">
            <div className="kpi-icon">
              <FaClock />
            </div>
            <div className="kpi-value">{kpis.pendingApprovals}</div>
            <div className="kpi-label">Pending Approvals</div>
          </div>
          <div className="kpi-card kpi-blue">
            <div className="kpi-icon">
              <FaUndoAlt />
            </div>
            <div className="kpi-value">₹{(kpis.totalRecoveries / 1000).toFixed(1)}L</div>
            <div className="kpi-label">Recoveries</div>
          </div>
          <div className="kpi-card kpi-purple">
            <div className="kpi-icon">
              <FaFileInvoiceDollar />
            </div>
            <div className="kpi-value">{kpis.activeAdvances}</div>
            <div className="kpi-label">Active Advances</div>
          </div>
          <div className="kpi-card kpi-error">
            <div className="kpi-icon">
              <FaExclamationTriangle />
            </div>
            <div className="kpi-value">{kpis.exceptions}</div>
            <div className="kpi-label">Exceptions</div>
          </div>
        </section>
        
        {/* Main Layout - 2 columns */}
        <div className="main-layout">
          {/* Left Column - Transaction Table */}
          <div className="col-span-8">
            <div className="transaction-table">
              <div className="table-header">
                <h3 className="table-title">Employee Adjustments Register</h3>
                <div className="tab-buttons">
                  <button className={`tab-button ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>All</button>
                  <button className={`tab-button ${activeTab === 'incentive' ? 'active' : ''}`} onClick={() => setActiveTab('incentive')}>Incentives</button>
                  <button className={`tab-button ${activeTab === 'advance' ? 'active' : ''}`} onClick={() => setActiveTab('advance')}>Advances</button>
                  <button className={`tab-button ${activeTab === 'recovery' ? 'active' : ''}`} onClick={() => setActiveTab('recovery')}>Recoveries</button>
                  <button className={`tab-button ${activeTab === 'bonus' ? 'active' : ''}`} onClick={() => setActiveTab('bonus')}>Bonus</button>
                  <button className={`tab-button ${activeTab === 'deduction' ? 'active' : ''}`} onClick={() => setActiveTab('deduction')}>Penalties</button>
                </div>
                <div className="bulk-actions">
                  <label className="checkbox-label">
                    <input type="checkbox" className="checkbox-custom" onChange={handleSelectAll} checked={selectedRows.length === filteredTransactions.length && filteredTransactions.length > 0} />
                    <span>Select All</span>
                  </label>
                  <button className="btn-ghost-small"><FaCheckDouble /> Bulk Approve</button>
                  <button className="btn-ghost-small"><FaTimes /> Bulk Reject</button>
                  <button className="btn-ghost-small"><FaFileInvoiceDollar /> Mark for Payroll</button>
                </div>
              </div>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th className="w-12"></th>
                      <th>Employee</th>
                      <th>Department</th>
                      <th>Entry Type</th>
                      <th>Reason</th>
                      <th>Amount</th>
                      <th>Recovery Plan</th>
                      <th>Date</th>
                      <th>Created By</th>
                      <th>Status</th>
                      <th>Payroll</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((item) => (
                      <tr key={item.id} className={`table-row ${selectedRows.includes(item.id) ? 'selected' : ''}`}>
                        <td>
                          <input
                            type="checkbox"
                            className="checkbox-custom"
                            checked={selectedRows.includes(item.id)}
                            onChange={() => handleRowSelect(item.id)}
                          />
                        </td>
                        <td>
                          <div className="employee-cell">
                            <img src={item.employee.avatar} alt={item.employee.name} className="employee-avatar-sm" />
                            <div>
                              <div className="employee-name">{item.employee.name}</div>
                              <div className="employee-id">{item.employee.id}</div>
                            </div>
                          </div>
                        </td>
                        <td><span>{item.employee.department}</span></td>
                        <td><span className={`type-badge ${getTypeBadgeClass(item.entryType)}`}>{getTypeIcon(item.entryType)} {item.entryType.charAt(0).toUpperCase() + item.entryType.slice(1)}</span></td>
                        <td><span>{item.reason}</span></td>
                        <td><span className={`amount ${item.entryType === 'deduction' || item.entryType === 'recovery' ? 'amount-negative' : 'amount-positive'}`}>₹{item.amount.toLocaleString()}</span></td>
                        <td><span className="recovery-plan">{item.recoveryPlan}</span></td>
                        <td><span className="date-text">{item.date}</span></td>
                        <td><span className="created-by">{item.createdBy}</span></td>
                        <td><span className={`status-chip ${getStatusChipClass(item.status)}`}>{getStatusText(item.status)}</span></td>
                        <td><span className="payroll-month">{item.payrollMonth}</span></td>
                        <td>
                          <div className="action-buttons-cell">
                            <button className="action-btn"><FaEye /></button>
                            <button className="action-btn"><FaEdit /></button>
                            <button className="action-btn success"><FaCheck /></button>
                            <button className="action-btn error"><FaTrash /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="table-footer">
                <div>Showing 1-{filteredTransactions.length} of {transactions.length} entries</div>
                <div className="pagination">
                  <button className="pagination-btn">Previous</button>
                  <button className="pagination-btn active">1</button>
                  <button className="pagination-btn">2</button>
                  <button className="pagination-btn">3</button>
                  <button className="pagination-btn">Next</button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right Column - Quick Add Panel */}
          <div className="col-span-4">
            <div className="space-y-5">
              {/* Quick Add Card */}
              <div className="quick-add-card">
                <h3 className="card-title"><FaPlusCircle /> Add Adjustment</h3>
                <div className="card-body">
                  <div>
                    <label className="form-label">Select Employee</label>
                    <select className="form-select" value={selectedEmployeeForEntry?.id || ''} onChange={(e) => {
                      const emp = employeesList.find(emp => emp.id === e.target.value);
                      setSelectedEmployeeForEntry(emp);
                    }}>
                      <option value="">Search employee...</option>
                      {employeesList.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name} - {emp.id}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Entry Type</label>
                    <select className="form-select" value={selectedEntryType} onChange={(e) => setSelectedEntryType(e.target.value)}>
                      <option value="incentive">Incentive</option>
                      <option value="advance">Advance</option>
                      <option value="bonus">Bonus</option>
                      <option value="recovery">Recovery</option>
                      <option value="deduction">Deduction</option>
                    </select>
                  </div>
                  
                  {/* Incentive Fields */}
                  {selectedEntryType === 'incentive' && (
                    <div className="dynamic-fields">
                      <div>
                        <label className="form-label-sm">Incentive Category</label>
                        <select className="form-input-sm" value={incentiveData.category} onChange={(e) => setIncentiveData({...incentiveData, category: e.target.value})}>
                          <option>Performance</option>
                          <option>Referral</option>
                          <option>Attendance</option>
                          <option>Festival</option>
                          <option>Sales</option>
                          <option>Custom</option>
                        </select>
                      </div>
                      <div>
                        <label className="form-label-sm">Amount (₹)</label>
                        <input type="number" className="form-input-sm" placeholder="Enter amount" value={incentiveData.amount} onChange={(e) => setIncentiveData({...incentiveData, amount: e.target.value})} />
                      </div>
                      <div>
                        <label className="form-label-sm">Notes</label>
                        <textarea rows="2" className="form-textarea-sm" placeholder="Add notes..." value={incentiveData.description} onChange={(e) => setIncentiveData({...incentiveData, description: e.target.value})}></textarea>
                      </div>
                    </div>
                  )}
                  
                  {/* Advance Fields */}
                  {selectedEntryType === 'advance' && (
                    <div className="dynamic-fields">
                      <div>
                        <label className="form-label-sm">Advance Category</label>
                        <select className="form-input-sm" value={advanceData.category} onChange={(e) => setAdvanceData({...advanceData, category: e.target.value})}>
                          <option>Salary Advance</option>
                          <option>Emergency</option>
                          <option>Medical</option>
                          <option>Travel</option>
                          <option>Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="form-label-sm">Advance Amount (₹)</label>
                        <input type="number" className="form-input-sm" placeholder="Enter amount" value={advanceData.amount} onChange={(e) => setAdvanceData({...advanceData, amount: e.target.value})} />
                      </div>
                      <div>
                        <label className="form-label-sm">Recovery Start Month</label>
                        <select className="form-input-sm" value={advanceData.recoveryStartMonth} onChange={(e) => setAdvanceData({...advanceData, recoveryStartMonth: e.target.value})}>
                          <option>May 2026</option>
                          <option>June 2026</option>
                          <option>July 2026</option>
                        </select>
                      </div>
                      <div>
                        <label className="form-label-sm">Number of Installments</label>
                        <input type="number" className="form-input-sm" placeholder="e.g. 6" value={advanceData.installments} onChange={(e) => setAdvanceData({...advanceData, installments: e.target.value})} />
                      </div>
                      <div className="toggle-item">
                        <span>Auto deduct every payroll</span>
                        <label className="toggle-switch">
                          <input type="checkbox" checked={advanceData.allowEarlyClosure} onChange={(e) => setAdvanceData({...advanceData, allowEarlyClosure: e.target.checked})} />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                      <div className="emi-preview">
                        <div className="emi-label">EMI Preview</div>
                        <div className="emi-value">₹{emiPreview.toFixed(0)} / month</div>
                      </div>
                    </div>
                  )}
                  
                  {/* Deduction Fields */}
                  {selectedEntryType === 'deduction' && (
                    <div className="dynamic-fields">
                      <div>
                        <label className="form-label-sm">Reason</label>
                        <input type="text" className="form-input-sm" placeholder="Enter reason" value={deductionData.type} onChange={(e) => setDeductionData({...deductionData, type: e.target.value})} />
                      </div>
                      <div>
                        <label className="form-label-sm">Amount (₹)</label>
                        <input type="number" className="form-input-sm" placeholder="Enter amount" value={deductionData.amount} onChange={(e) => setDeductionData({...deductionData, amount: e.target.value})} />
                      </div>
                      <div>
                        <label className="form-label-sm">Recovery Mode</label>
                        <select className="form-input-sm" value={deductionData.recoveryMode} onChange={(e) => setDeductionData({...deductionData, recoveryMode: e.target.value})}>
                          <option>Current Payroll</option>
                          <option>Installments</option>
                        </select>
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <label className="form-label">Effective Payroll Month</label>
                    <select className="form-select">
                      <option>April 2026</option>
                      <option>May 2026</option>
                      <option>June 2026</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="form-label">Upload Proof</label>
                    <div className="upload-zone" onClick={() => document.getElementById('fileUpload').click()}>
                      <FaCloudUploadAlt className="upload-icon" />
                      <div className="upload-text">Click to upload or drag file</div>
                      <input type="file" id="fileUpload" style={{ display: 'none' }} onChange={(e) => setUploadedFile(e.target.files[0])} />
                    </div>
                  </div>
                  
                  <div>
                    <label className="form-label">Remarks</label>
                    <textarea rows="2" className="form-textarea" placeholder="Optional remarks..." value={internalComments} onChange={(e) => setInternalComments(e.target.value)}></textarea>
                  </div>
                  
                  <div className="action-row">
                    <button className="btn-secondary flex-1"><FaSave /> Save Draft</button>
                    <button className="btn-primary flex-1" onClick={handleSubmitEntry}><FaPaperPlane /> Submit</button>
                  </div>
                </div>
              </div>
              
              {/* Employee Snapshot */}
              <div className="snapshot-card">
                <h4 className="snapshot-title"><FaUserCircle /> Employee Snapshot</h4>
                <div className="snapshot-employee">
                  <img src={selectedEmployeeDetails?.avatar} alt={selectedEmployeeDetails?.name} className="snapshot-avatar" />
                  <div>
                    <div className="snapshot-name">{selectedEmployeeDetails?.name || 'Select Employee'}</div>
                    <div className="snapshot-dept">{selectedEmployeeDetails?.department || '—'}</div>
                  </div>
                </div>
                <div className="snapshot-details">
                  <div className="detail-row"><span>Current Gross Salary</span><span>₹{selectedEmployeeDetails?.grossSalary?.toLocaleString() || '—'}</span></div>
                  <div className="detail-row"><span>Last 3 Months Incentives</span><span className="success-text">₹8,500</span></div>
                  <div className="detail-row"><span>Outstanding Advance</span><span className="warning-text">₹0</span></div>
                  <div className="detail-row"><span>This Month Net Impact</span><span className={netImpact.newAmount >= 0 ? 'success-text' : 'error-text'}>{netImpact.newAmount >= 0 ? '+' : ''}₹{Math.abs(netImpact.newAmount).toLocaleString()}</span></div>
                  <div className="detail-row border-top"><span>Payroll Status</span><span className="status-chip status-approved">Ready</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Bottom Status Bar */}
      <div className="bottom-status-bar">
        <div className="status-left">
          <div className="status-label">Payroll Readiness</div>
          <div className="status-stats">
            <span className="stat"><FaFileInvoiceDollar /> <strong>{transactions.length}</strong> Entries</span>
            <span className="stat"><FaCheckCircle /> <strong>{transactions.filter(t => t.status === 'approved').length}</strong> Approved</span>
            <span className="stat"><FaClock /> <strong>{transactions.filter(t => t.status === 'pending').length}</strong> Pending</span>
            <span className="stat"><FaExclamationCircle /> <strong>{transactions.filter(t => t.status === 'rejected').length}</strong> Errors</span>
          </div>
        </div>
        <div className="progress-container">
          <div className="progress-label"><span>Completion</span><span className="success-text">{Math.round((transactions.filter(t => t.status === 'approved' || t.status === 'processed').length / transactions.length) * 100)}%</span></div>
          <div className="progress-bar-bg"><div className="progress-bar-fill" style={{ width: `${Math.round((transactions.filter(t => t.status === 'approved' || t.status === 'processed').length / transactions.length) * 100)}%` }}></div></div>
        </div>
      </div>
      
      {/* Add New Entry Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="custom-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="custom-modal-header">
              <h3 className="custom-modal-title">Add New Adjustment</h3>
              <button className="custom-modal-close" onClick={() => setShowAddModal(false)}>×</button>
            </div>
            <div className="custom-modal-body">
              {/* Employee Selection Section */}
              <div className="modal-section">
                <h4 className="section-title">Step 1: Employee Selection</h4>
                <div className="employee-search-wrapper">
                  <FaSearch className="search-icon-inline" />
                  <input 
                    type="text" 
                    className="employee-search-input" 
                    placeholder="Search employee by Name, ID, or Mobile..." 
                    value={employeeSearchTerm} 
                    onChange={(e) => setEmployeeSearchTerm(e.target.value)} 
                  />
                </div>
                {filteredEmployees.length > 0 && (
                  <div className="employee-list">
                    {filteredEmployees.map(emp => (
                      <div 
                        key={emp.id} 
                        className={`employee-item ${selectedEmployeeForEntry?.id === emp.id ? 'selected' : ''}`} 
                        onClick={() => setSelectedEmployeeForEntry(emp)}
                      >
                        <img src={emp.avatar} alt={emp.name} className="employee-avatar-md" />
                        <div className="employee-info">
                          <div className="font-semibold">{emp.name}</div>
                          <div className="employee-meta">{emp.id} • {emp.department} • {emp.designation}</div>
                        </div>
                        {selectedEmployeeForEntry?.id === emp.id && <FaCheck className="check-icon" />}
                      </div>
                    ))}
                  </div>
                )}
                {selectedEmployeeForEntry && (
                  <div className="selected-employee-strip">
                    <img src={selectedEmployeeForEntry.avatar} alt={selectedEmployeeForEntry.name} className="selected-avatar" />
                    <div className="selected-details">
                      <div><span>Name</span><div>{selectedEmployeeForEntry.name}</div></div>
                      <div><span>Emp ID</span><div>{selectedEmployeeForEntry.id}</div></div>
                      <div><span>Department</span><div>{selectedEmployeeForEntry.department}</div></div>
                      <div><span>Designation</span><div>{selectedEmployeeForEntry.designation}</div></div>
                      <div><span>Branch</span><div>{selectedEmployeeForEntry.branch}</div></div>
                      <div><span>Monthly Gross</span><div className="success-text">₹{selectedEmployeeForEntry.grossSalary.toLocaleString()}</div></div>
                    </div>
                    <span className="status-chip status-ready">Ready</span>
                  </div>
                )}
              </div>
              
              {/* Adjustment Type Selection */}
              <div className="modal-section">
                <h4 className="section-title">Step 2: Select Adjustment Type</h4>
                <div className="type-buttons">
                  {['incentive', 'advance', 'bonus', 'recovery', 'deduction'].map(type => (
                    <button 
                      key={type} 
                      className={`type-btn ${selectedEntryType === type ? 'active' : ''}`} 
                      onClick={() => setSelectedEntryType(type)}
                    >
                      {type === 'incentive' && <FaGift />}
                      {type === 'advance' && <FaHandHoldingUsd />}
                      {type === 'bonus' && <FaTrophy />}
                      {type === 'recovery' && <FaUndoAlt />}
                      {type === 'deduction' && <FaMinusCircle />}
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Incentive Details Form */}
              {selectedEntryType === 'incentive' && (
                <div className="modal-section">
                  <h4 className="section-title">Incentive Details</h4>
                  <div className="form-grid">
                    <div>
                      <label>Incentive Category</label>
                      <select value={incentiveData.category} onChange={(e) => setIncentiveData({...incentiveData, category: e.target.value})}>
                        <option>Performance</option><option>Attendance</option><option>Referral</option>
                        <option>Sales</option><option>Festival</option><option>Spot Award</option><option>Custom</option>
                      </select>
                    </div>
                    <div>
                      <label>Amount (₹)</label>
                      <input type="number" placeholder="Enter amount" value={incentiveData.amount} onChange={(e) => setIncentiveData({...incentiveData, amount: e.target.value})} />
                    </div>
                    <div>
                      <label>Effective Payroll Month</label>
                      <select value={incentiveData.effectiveMonth} onChange={(e) => setIncentiveData({...incentiveData, effectiveMonth: e.target.value})}>
                        <option>April 2026</option><option>May 2026</option><option>June 2026</option>
                      </select>
                    </div>
                    <div>
                      <label>Recurring</label>
                      <select value={incentiveData.recurring} onChange={(e) => setIncentiveData({...incentiveData, recurring: e.target.value})}>
                        <option>One Time</option><option>Monthly</option><option>Quarterly</option>
                      </select>
                    </div>
                  </div>
                  <div className="toggle-item mt-3">
                    <span>Taxable</span>
                    <label className="toggle-switch">
                      <input type="checkbox" checked={incentiveData.taxable} onChange={(e) => setIncentiveData({...incentiveData, taxable: e.target.checked})} />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="mt-3">
                    <label>Description / Reason</label>
                    <textarea rows="3" placeholder="Provide reason for this incentive..." value={incentiveData.description} onChange={(e) => setIncentiveData({...incentiveData, description: e.target.value})} />
                  </div>
                </div>
              )}
              
              {/* Internal Comments */}
              <div className="modal-section">
                <h4 className="section-title">Internal Comments</h4>
                <textarea rows="3" placeholder="Add internal notes for HR/Payroll team (not visible to employee)..." value={internalComments} onChange={(e) => setInternalComments(e.target.value)} />
              </div>
              
              {/* Net Impact Preview */}
              {selectedEmployeeForEntry && (
                <div className="net-impact-preview">
                  <h4 className="section-title"><FaChartLine /> Net Impact Preview</h4>
                  <div className="impact-row">
                    <span>Current Net Salary</span>
                    <span>₹{netImpact.currentNet.toLocaleString()}</span>
                  </div>
                  <div className="impact-delta">
                    <span className={netImpact.newAmount >= 0 ? 'success-text' : 'error-text'}>
                      {netImpact.newAmount >= 0 ? '+' : ''}₹{Math.abs(netImpact.newAmount).toLocaleString()}
                    </span>
                  </div>
                  <div className="impact-total">
                    <span>Projected Net Salary</span>
                    <span className="accent-text">₹{netImpact.projectedNet.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
            <div className="custom-modal-footer">
              <button className="btn-ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="btn-secondary"><FaSave /> Save Draft</button>
              <button className="btn-primary" onClick={handleSubmitEntry}><FaPaperPlane /> Submit for Approval</button>
            </div>
          </div>
        </div>
      )}
      
      {/* Global Styles */}
      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        .incentives-advances-container {
          font-family: 'Outfit', sans-serif;
          background: #050505;
          min-height: 100vh;
          color: #FFFFFF;
        }
        
        /* Main Content */
        .main-content {
          max-width: 1600px;
          margin: 0 auto;
          padding: 0 24px 24px;
        }
        
        /* Page Header */
        .page-header {
          padding: 20px 0;
          border-bottom: 1px solid rgba(169, 163, 201, 0.1);
          margin-bottom: 24px;
        }
        
        .page-title {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 8px;
          color: #FFFFFF;
        }
        
        .page-subtitle {
          font-size: 13px;
          color: #A9A3C9;
          margin: 0;
        }
        
        /* Filter Bar */
        .filter-bar {
          background: #0F0B24;
          border: 1px solid rgba(169, 163, 201, 0.1);
          border-radius: 16px;
          padding: 16px;
          margin-bottom: 20px;
        }
        
        .filter-controls {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 16px;
        }
        
        .filter-select {
          background: #161032;
          border: 1px solid rgba(169, 163, 201, 0.2);
          border-radius: 8px;
          padding: 8px 12px;
          color: #FFFFFF;
          font-size: 12px;
          font-family: 'Outfit', sans-serif;
          cursor: pointer;
          flex: 1 1 150px;
        }
        
        .filter-select:focus {
          outline: none;
          border-color: #8660F8;
        }
        
        .search-input-wrapper {
          position: relative;
          flex: 2 1 250px;
        }
        
        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #A9A3C9;
          font-size: 12px;
        }
        
        .search-input {
          width: 100%;
          background: #161032;
          border: 1px solid rgba(169, 163, 201, 0.2);
          border-radius: 8px;
          padding: 8px 12px 8px 36px;
          color: #FFFFFF;
          font-size: 12px;
          font-family: 'Outfit', sans-serif;
        }
        
        .search-input:focus {
          outline: none;
          border-color: #8660F8;
        }
        
        .action-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          justify-content: flex-end;
        }
        
        /* Buttons */
        .btn-primary {
          background: #8660F8;
          color: #FFFFFF;
          padding: 8px 20px;
          border-radius: 24px;
          font-weight: 600;
          font-size: 12px;
          border: none;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
        }
        
        .btn-primary:hover {
          background: #6b4cd4;
          transform: translateY(-1px);
          box-shadow: 0 4px 15px rgba(134, 96, 248, 0.4);
        }
        
        .btn-secondary {
          background: rgba(169, 163, 201, 0.1);
          color: #FFFFFF;
          padding: 8px 20px;
          border-radius: 24px;
          font-weight: 500;
          font-size: 12px;
          border: 1px solid rgba(169, 163, 201, 0.2);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
        }
        
        .btn-secondary:hover {
          background: rgba(169, 163, 201, 0.2);
          border-color: rgba(169, 163, 201, 0.3);
        }
        
        .btn-ghost {
          background: transparent;
          color: #A9A3C9;
          padding: 8px 16px;
          border-radius: 20px;
          font-weight: 500;
          font-size: 12px;
          border: 1px solid rgba(169, 163, 201, 0.15);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
        }
        
        .btn-ghost:hover {
          color: #FFFFFF;
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(169, 163, 201, 0.3);
        }
        
        .btn-ghost-small {
          background: transparent;
          color: #A9A3C9;
          padding: 4px 12px;
          border-radius: 16px;
          font-weight: 500;
          font-size: 11px;
          border: 1px solid rgba(169, 163, 201, 0.15);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          transition: all 0.2s;
        }
        
        .btn-ghost-small:hover {
          color: #FFFFFF;
          background: rgba(255, 255, 255, 0.05);
        }
        
        /* KPI Cards */
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 16px;
          margin-bottom: 20px;
        }
        
        .kpi-card {
          background: #0F0B24;
          border: 1px solid rgba(169, 163, 201, 0.1);
          border-radius: 16px;
          padding: 16px;
          transition: all 0.2s;
        }
        
        .kpi-card:hover {
          transform: translateY(-2px);
          border-color: rgba(134, 96, 248, 0.3);
        }
        
        .kpi-success { border-left: 3px solid #4ADE80; }
        .kpi-warning { border-left: 3px solid #F59E0B; }
        .kpi-accent { border-left: 3px solid #8660F8; }
        .kpi-blue { border-left: 3px solid #3B82F6; }
        .kpi-purple { border-left: 3px solid #A855F7; }
        .kpi-error { border-left: 3px solid #EF4444; }
        
        .kpi-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 12px;
          font-size: 16px;
        }
        
        .kpi-success .kpi-icon { background: rgba(74, 222, 128, 0.1); color: #4ADE80; }
        .kpi-warning .kpi-icon { background: rgba(245, 158, 11, 0.1); color: #F59E0B; }
        .kpi-accent .kpi-icon { background: rgba(134, 96, 248, 0.1); color: #8660F8; }
        .kpi-blue .kpi-icon { background: rgba(59, 130, 246, 0.1); color: #3B82F6; }
        .kpi-purple .kpi-icon { background: rgba(168, 85, 247, 0.1); color: #A855F7; }
        .kpi-error .kpi-icon { background: rgba(239, 68, 68, 0.1); color: #EF4444; }
        
        .kpi-value {
          font-size: 24px;
          font-weight: 700;
          margin-bottom: 4px;
        }
        
        .kpi-success .kpi-value { color: #4ADE80; }
        .kpi-warning .kpi-value { color: #F59E0B; }
        .kpi-accent .kpi-value { color: #8660F8; }
        .kpi-blue .kpi-value { color: #3B82F6; }
        .kpi-purple .kpi-value { color: #A855F7; }
        .kpi-error .kpi-value { color: #EF4444; }
        
        .kpi-label {
          font-size: 11px;
          color: #A9A3C9;
        }
        
        /* Main Layout */
        .main-layout {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 20px;
        }
        
        .col-span-8 { grid-column: span 8; }
        .col-span-4 { grid-column: span 4; }
        
        /* Transaction Table */
        .transaction-table {
          background: #0F0B24;
          border: 1px solid rgba(169, 163, 201, 0.1);
          border-radius: 16px;
          overflow: hidden;
        }
        
        .table-header {
          padding: 20px 24px 16px;
          border-bottom: 1px solid rgba(169, 163, 201, 0.1);
        }
        
        .table-title {
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 16px;
          color: #FFFFFF;
        }
        
        .tab-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 16px;
        }
        
        .tab-button {
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
          background: transparent;
          border: none;
          color: #A9A3C9;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .tab-button:hover {
          color: #FFFFFF;
          background: rgba(255, 255, 255, 0.05);
        }
        
        .tab-button.active {
          background: #8660F8;
          color: #FFFFFF;
          box-shadow: 0 0 15px rgba(134, 96, 248, 0.3);
        }
        
        .bulk-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px;
        }
        
        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-size: 12px;
          color: #A9A3C9;
        }
        
        .checkbox-custom {
          width: 16px;
          height: 16px;
          cursor: pointer;
          accent-color: #8660F8;
        }
        
        /* Data Table */
        .table-wrapper {
          overflow-x: auto;
        }
        
        .data-table {
          width: 100%;
          border-collapse: collapse;
        }
        
        .data-table th {
          background: #161032;
          padding: 12px 16px;
          text-align: left;
          font-size: 10px;
          font-weight: 600;
          color: #A9A3C9;
          border-bottom: 1px solid rgba(169, 163, 201, 0.1);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        
        .data-table td {
          padding: 14px 16px;
          font-size: 12px;
          border-bottom: 1px solid rgba(169, 163, 201, 0.05);
        }
        
        .table-row {
          transition: background 0.15s;
          cursor: pointer;
        }
        
        .table-row:hover {
          background: rgba(134, 96, 248, 0.04);
        }
        
        .table-row.selected {
          background: rgba(134, 96, 248, 0.08);
          border-left: 3px solid #8660F8;
        }
        
        .employee-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .employee-avatar-sm {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          object-fit: cover;
        }
        
        .employee-name {
          font-weight: 600;
          font-size: 12px;
        }
        
        .employee-id {
          font-size: 10px;
          color: #A9A3C9;
        }
        
        .type-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 600;
        }
        
        .type-incentive { background: rgba(74, 222, 128, 0.1); color: #4ADE80; border: 1px solid rgba(74, 222, 128, 0.2); }
        .type-advance { background: rgba(245, 158, 11, 0.1); color: #F59E0B; border: 1px solid rgba(245, 158, 11, 0.2); }
        .type-recovery { background: rgba(239, 68, 68, 0.1); color: #EF4444; border: 1px solid rgba(239, 68, 68, 0.2); }
        .type-bonus { background: rgba(134, 96, 248, 0.1); color: #8660F8; border: 1px solid rgba(134, 96, 248, 0.2); }
        .type-deduction { background: rgba(148, 163, 184, 0.1); color: #94A3B8; border: 1px solid rgba(148, 163, 184, 0.2); }
        
        .amount-positive { color: #4ADE80; font-weight: 600; }
        .amount-negative { color: #EF4444; font-weight: 600; }
        
        .recovery-plan, .date-text, .created-by, .payroll-month {
          font-size: 11px;
          color: #A9A3C9;
        }
        
        .status-chip {
          display: inline-block;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 600;
        }
        
        .status-approved { background: rgba(74, 222, 128, 0.1); color: #4ADE80; border: 1px solid rgba(74, 222, 128, 0.2); }
        .status-pending { background: rgba(245, 158, 11, 0.1); color: #F59E0B; border: 1px solid rgba(245, 158, 11, 0.2); }
        .status-processed { background: rgba(59, 130, 246, 0.1); color: #3B82F6; border: 1px solid rgba(59, 130, 246, 0.2); }
        .status-recovered { background: rgba(134, 96, 248, 0.1); color: #8660F8; border: 1px solid rgba(134, 96, 248, 0.2); }
        .status-rejected { background: rgba(239, 68, 68, 0.1); color: #EF4444; border: 1px solid rgba(239, 68, 68, 0.2); }
        .status-ready { background: rgba(74, 222, 128, 0.1); color: #4ADE80; border: 1px solid rgba(74, 222, 128, 0.2); }
        
        .action-buttons-cell {
          display: flex;
          gap: 6px;
          justify-content: flex-end;
        }
        
        .action-btn {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #161032;
          border: 1px solid rgba(169, 163, 201, 0.15);
          color: #A9A3C9;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }
        
        .action-btn:hover {
          background: rgba(134, 96, 248, 0.2);
          color: #FFFFFF;
        }
        
        .action-btn.success:hover { background: rgba(74, 222, 128, 0.2); color: #4ADE80; }
        .action-btn.error:hover { background: rgba(239, 68, 68, 0.2); color: #EF4444; }
        
        .table-footer {
          padding: 12px 20px;
          border-top: 1px solid rgba(169, 163, 201, 0.1);
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 11px;
          color: #A9A3C9;
        }
        
        .pagination {
          display: flex;
          gap: 6px;
        }
        
        .pagination-btn {
          padding: 5px 12px;
          border-radius: 6px;
          background: #161032;
          border: 1px solid rgba(169, 163, 201, 0.15);
          color: #A9A3C9;
          font-size: 11px;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .pagination-btn:hover {
          background: rgba(134, 96, 248, 0.2);
          color: #FFFFFF;
        }
        
        .pagination-btn.active {
          background: #8660F8;
          color: #FFFFFF;
          border: none;
        }
        
        /* Quick Add Card */
        .quick-add-card {
          background: #0F0B24;
          border: 1px solid rgba(169, 163, 201, 0.1);
          border-radius: 16px;
          margin-bottom: 20px;
        }
        
        .card-title {
          font-size: 16px;
          font-weight: 600;
          padding: 18px 20px;
          border-bottom: 1px solid rgba(169, 163, 201, 0.1);
          display: flex;
          align-items: center;
          gap: 8px;
          color: #FFFFFF;
        }
        
        .card-title svg { color: #8660F8; }
        
        .card-body {
          padding: 20px;
        }
        
        .form-label {
          font-size: 11px;
          color: #A9A3C9;
          margin-bottom: 6px;
          display: block;
          font-weight: 500;
        }
        
        .form-label-sm {
          font-size: 10px;
          color: #A9A3C9;
          margin-bottom: 4px;
          display: block;
        }
        
        .form-select, .form-input {
          width: 100%;
          background: #161032;
          border: 1px solid rgba(169, 163, 201, 0.2);
          border-radius: 8px;
          padding: 10px 12px;
          color: #FFFFFF;
          font-size: 12px;
          font-family: 'Outfit', sans-serif;
          margin-bottom: 12px;
        }
        
        .form-input-sm {
          width: 100%;
          background: #161032;
          border: 1px solid rgba(169, 163, 201, 0.2);
          border-radius: 8px;
          padding: 8px 12px;
          color: #FFFFFF;
          font-size: 12px;
          font-family: 'Outfit', sans-serif;
        }
        
        .form-textarea {
          width: 100%;
          background: #161032;
          border: 1px solid rgba(169, 163, 201, 0.2);
          border-radius: 8px;
          padding: 10px 12px;
          color: #FFFFFF;
          font-size: 12px;
          font-family: 'Outfit', sans-serif;
          resize: none;
        }
        
        .form-textarea-sm {
          width: 100%;
          background: #161032;
          border: 1px solid rgba(169, 163, 201, 0.2);
          border-radius: 8px;
          padding: 8px 12px;
          color: #FFFFFF;
          font-size: 12px;
          font-family: 'Outfit', sans-serif;
          resize: none;
        }
        
        .form-select:focus, .form-input:focus, .form-textarea:focus {
          outline: none;
          border-color: #8660F8;
          box-shadow: 0 0 0 3px rgba(134, 96, 248, 0.1);
        }
        
        .dynamic-fields {
          margin: 16px 0;
          padding: 12px;
          background: rgba(22, 16, 50, 0.5);
          border-radius: 12px;
        }
        
        .toggle-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 0;
        }
        
        .toggle-switch {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
        }
        
        .toggle-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }
        
        .toggle-slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(169, 163, 201, 0.2);
          transition: 0.3s;
          border-radius: 24px;
        }
        
        .toggle-slider:before {
          position: absolute;
          content: "";
          height: 18px;
          width: 18px;
          left: 3px;
          bottom: 3px;
          background-color: white;
          transition: 0.3s;
          border-radius: 50%;
        }
        
        input:checked + .toggle-slider {
          background-color: #8660F8;
        }
        
        input:checked + .toggle-slider:before {
          transform: translateX(20px);
        }
        
        .emi-preview {
          background: rgba(134, 96, 248, 0.1);
          border: 1px solid rgba(134, 96, 248, 0.2);
          border-radius: 10px;
          padding: 12px;
          text-align: center;
        }
        
        .emi-label {
          font-size: 10px;
          color: #A9A3C9;
          margin-bottom: 4px;
        }
        
        .emi-value {
          font-size: 18px;
          font-weight: 700;
          color: #8660F8;
        }
        
        .upload-zone {
          border: 2px dashed rgba(169, 163, 201, 0.2);
          border-radius: 12px;
          padding: 20px;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .upload-zone:hover {
          border-color: #8660F8;
          background: rgba(134, 96, 248, 0.05);
        }
        
        .upload-icon {
          font-size: 28px;
          color: #8660F8;
          margin-bottom: 8px;
        }
        
        .upload-text {
          font-size: 11px;
          color: #A9A3C9;
        }
        
        .action-row {
          display: flex;
          gap: 12px;
          margin-top: 16px;
        }
        
        .flex-1 { flex: 1; }
        
        /* Snapshot Card */
        .snapshot-card {
          background: #0F0B24;
          border: 1px solid rgba(169, 163, 201, 0.1);
          border-radius: 16px;
          margin-bottom: 20px;
        }
        
        .snapshot-title {
          font-size: 13px;
          font-weight: 600;
          padding: 16px 20px;
          border-bottom: 1px solid rgba(169, 163, 201, 0.1);
          display: flex;
          align-items: center;
          gap: 8px;
          color: #FFFFFF;
        }
        
        .snapshot-title svg { color: #8660F8; font-size: 14px; }
        
        .snapshot-employee {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
          border-bottom: 1px solid rgba(169, 163, 201, 0.1);
        }
        
        .snapshot-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid rgba(134, 96, 248, 0.3);
        }
        
        .snapshot-name {
          font-weight: 600;
          font-size: 14px;
        }
        
        .snapshot-dept {
          font-size: 11px;
          color: #A9A3C9;
        }
        
        .snapshot-details {
          padding: 16px 20px;
        }
        
        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          font-size: 12px;
        }
        
        .detail-row span:first-child { color: #A9A3C9; }
        .detail-row span:last-child { font-weight: 500; color: #FFFFFF; }
        
        .border-top {
          border-top: 1px solid rgba(169, 163, 201, 0.1);
          margin-top: 8px;
          padding-top: 12px;
        }
        
        .success-text { color: #4ADE80; }
        .warning-text { color: #F59E0B; }
        .error-text { color: #EF4444; }
        .accent-text { color: #8660F8; }
        
        /* Bottom Status Bar */
        .bottom-status-bar {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(135deg, #0F0B24, #161032);
          backdrop-filter: blur(12px);
          border-top: 1px solid rgba(169, 163, 201, 0.1);
          padding: 12px 24px;
          z-index: 40;
        }
        
        .status-left {
          display: flex;
          align-items: center;
          gap: 24px;
          flex-wrap: wrap;
        }
        
        .status-label {
          font-size: 13px;
          font-weight: 600;
          color: #FFFFFF;
        }
        
        .status-stats {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
        }
        
        .stat {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #A9A3C9;
        }
        
        .stat svg { font-size: 12px; }
        .stat strong { color: #FFFFFF; }
        
        .progress-container {
          width: 250px;
        }
        
        .progress-label {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;
          font-size: 10px;
        }
        
        .progress-bar-bg {
          height: 6px;
          background: #161032;
          border-radius: 4px;
          overflow: hidden;
        }
        
        .progress-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #4ADE80, #8660F8);
          border-radius: 4px;
        }
        
        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(4px);
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .custom-modal-container {
          background: #0F0B24;
          border: 1px solid rgba(169, 163, 201, 0.2);
          border-radius: 20px;
          width: 90%;
          max-width: 800px;
          max-height: 85vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        
        .custom-modal-header {
          padding: 18px 24px;
          border-bottom: 1px solid rgba(169, 163, 201, 0.1);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .custom-modal-title {
          font-size: 18px;
          font-weight: 700;
          color: #FFFFFF;
        }
        
        .custom-modal-close {
          background: #161032;
          border: 1px solid rgba(169, 163, 201, 0.2);
          border-radius: 50%;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #A9A3C9;
          font-size: 18px;
          transition: all 0.2s;
        }
        
        .custom-modal-close:hover {
          background: rgba(239, 68, 68, 0.2);
          color: #EF4444;
        }
        
        .custom-modal-body {
          padding: 24px;
          overflow-y: auto;
          flex: 1;
        }
        
        .custom-modal-footer {
          padding: 16px 24px;
          border-top: 1px solid rgba(169, 163, 201, 0.1);
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }
        
        .modal-section {
          margin-bottom: 28px;
          padding-bottom: 20px;
          border-bottom: 1px solid rgba(169, 163, 201, 0.08);
        }
        
        .modal-section:last-child {
          border-bottom: none;
          margin-bottom: 0;
          padding-bottom: 0;
        }
        
        .section-title {
          font-size: 13px;
          font-weight: 600;
          color: #A9A3C9;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 16px;
        }
        
        .employee-search-wrapper {
          position: relative;
          margin-bottom: 16px;
        }
        
        .search-icon-inline {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #A9A3C9;
          font-size: 12px;
        }
        
        .employee-search-input {
          width: 100%;
          background: #161032;
          border: 1px solid rgba(169, 163, 201, 0.2);
          border-radius: 10px;
          padding: 10px 12px 10px 36px;
          color: #FFFFFF;
          font-size: 13px;
        }
        
        .employee-list {
          max-height: 250px;
          overflow-y: auto;
          border: 1px solid rgba(169, 163, 201, 0.1);
          border-radius: 10px;
        }
        
        .employee-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          cursor: pointer;
          transition: all 0.2s;
          border-bottom: 1px solid rgba(169, 163, 201, 0.05);
        }
        
        .employee-item:hover {
          background: rgba(134, 96, 248, 0.08);
        }
        
        .employee-item.selected {
          background: rgba(134, 96, 248, 0.15);
          border-left: 3px solid #8660F8;
        }
        
        .employee-avatar-md {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          object-fit: cover;
        }
        
        .employee-info {
          flex: 1;
        }
        
        .employee-meta {
          font-size: 11px;
          color: #A9A3C9;
        }
        
        .check-icon {
          color: #4ADE80;
        }
        
        .selected-employee-strip {
          background: linear-gradient(135deg, #161032, #1a1440);
          border: 1px solid rgba(134, 96, 248, 0.2);
          border-radius: 12px;
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 16px;
          margin-top: 16px;
          flex-wrap: wrap;
        }
        
        .selected-avatar {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid rgba(134, 96, 248, 0.3);
        }
        
        .selected-details {
          flex: 1;
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 12px;
        }
        
        .selected-details div span {
          font-size: 10px;
          color: #A9A3C9;
          display: block;
          margin-bottom: 4px;
        }
        
        .selected-details div div {
          font-weight: 600;
          font-size: 12px;
          color: #FFFFFF;
        }
        
        .type-buttons {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 10px;
        }
        
        .type-btn {
          padding: 12px;
          border-radius: 12px;
          background: rgba(169, 163, 201, 0.05);
          border: 2px solid rgba(169, 163, 201, 0.1);
          color: #A9A3C9;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          text-align: center;
        }
        
        .type-btn svg {
          display: block;
          margin: 0 auto 8px;
          font-size: 18px;
        }
        
        .type-btn:hover {
          background: rgba(169, 163, 201, 0.1);
          border-color: rgba(169, 163, 201, 0.2);
          color: #FFFFFF;
        }
        
        .type-btn.active {
          background: #8660F8;
          border-color: #8660F8;
          color: #FFFFFF;
          box-shadow: 0 0 20px rgba(134, 96, 248, 0.4);
        }
        
        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        
        .form-grid label {
          font-size: 11px;
          color: #A9A3C9;
          margin-bottom: 4px;
          display: block;
        }
        
        .form-grid select, .form-grid input {
          width: 100%;
          background: #161032;
          border: 1px solid rgba(169, 163, 201, 0.2);
          border-radius: 8px;
          padding: 8px 12px;
          color: #FFFFFF;
          font-size: 12px;
        }
        
        .net-impact-preview {
          background: rgba(134, 96, 248, 0.05);
          border: 1px solid rgba(134, 96, 248, 0.15);
          border-radius: 12px;
          padding: 16px;
          margin-top: 20px;
        }
        
        .impact-row, .impact-total {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
        }
        
        .impact-delta {
          text-align: center;
          padding: 12px;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 8px;
          margin: 8px 0;
          font-size: 16px;
          font-weight: 700;
        }
        
        .impact-total {
          border-top: 1px solid rgba(134, 96, 248, 0.2);
          margin-top: 8px;
          padding-top: 12px;
          font-weight: 700;
        }
        
        /* Utilities */
        .space-y-5 > * + * { margin-top: 20px; }
        .space-y-3 > * + * { margin-top: 12px; }
        .space-y-2 > * + * { margin-top: 8px; }
        .mt-3 { margin-top: 12px; }
        .mb-2 { margin-bottom: 8px; }
        .mr-2 { margin-right: 8px; }
        .mr-1 { margin-right: 4px; }
        .w-12 { width: 48px; }
        .text-right { text-align: right; }
        .text-xs { font-size: 10px; }
        .text-sm { font-size: 12px; }
        .text-lg { font-size: 16px; }
        .font-semibold { font-weight: 600; }
        .font-bold { font-weight: 700; }
      `}</style>
    </div>
  );
};

export default IncentivesAdvances;