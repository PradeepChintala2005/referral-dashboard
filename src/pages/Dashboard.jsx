import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function Dashboard() {
  const navigate = useNavigate();
  
  const [metrics, setMetrics] = useState([]);
  const [summary, setSummary] = useState(null);
  const [share, setShare] = useState({ link: '', code: '' });
  const [referrals, setReferrals] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('desc');
  
  const [page, setPage] = useState(1);
  const limit = 10;
  
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  async function loadData() {
    setLoading(true);
    setError('');
    const token = Cookies.get('jwt_token');

    try {
      let url = 'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals';
      let queryParams = [];
      
      if (search) {
        queryParams.push(`search=${search}`);
      }
      if (sort) {
        queryParams.push(`sort=${sort}`);
      }
      
      if (queryParams.length > 0) {
        url += '?' + queryParams.join('&');
      }

      const res = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!res.ok) {
        setError('Failed to fetch dashboard data');
        setLoading(false);
        return;
      }

      const body = await res.json();

      if (body.success) {
        const dataObj = body.data ? body.data : body;
        setMetrics(dataObj.metrics || []);
        setSummary(dataObj.serviceSummary || null);
        setShare(dataObj.referral || { link: '', code: '' });
        setReferrals(dataObj.referrals || []);
        setPage(1);
      } else {
        setError(body.message || 'Failed to fetch dashboard data');
      }
    } catch (err) {
      setError('Failed to connect to the server');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [search, sort]);

  function copyLink() {
    if (share.link) {
      navigator.clipboard.writeText(share.link);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1500);
    }
  }

  function copyCode() {
    if (share.code) {
      navigator.clipboard.writeText(share.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1500);
    }
  }

  const start = (page - 1) * limit;
  const paginatedReferrals = referrals.slice(start, start + limit);
  const totalPages = Math.ceil(referrals.length / limit) || 1;

  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      
      <main className="container">
        <header style={{ marginBottom: '20px' }}>
          <h1 className="page-title">Referral Dashboard</h1>
          <p className="page-subtitle">Track your referrals, earnings, and partner activity in one place.</p>
        </header>

        {error && (
          <div className="error-msg" role="alert">
            <div>
              <strong>Fetch Failure</strong>
              <div>{error}</div>
            </div>
          </div>
        )}

        {loading && referrals.length === 0 ? (
          <div className="loading-box">
            <div className="spinner"></div>
            <p>Loading your dashboard details...</p>
          </div>
        ) : (
          <>
            <section role="region" aria-label="Overview metrics" className="metrics-container">
              <h2 style={{ display: 'none' }}>Overview</h2>
              {metrics.map((m, idx) => (
                <div key={m.id || idx} className={`metric-card color-${idx % 4}`}>
                  <span className="metric-label">{m.label}</span>
                  <span className="metric-value">{m.value}</span>
                </div>
              ))}
            </section>

            <div className="content-grid">
              <section role="region" aria-label="Service summary" className="card-box flex-1">
                <h2 className="card-title">Service summary</h2>
                {summary ? (
                  <div className="summary-list">
                    <div className="summary-row">
                      <span className="summary-label">Service</span>
                      <span className="summary-value">{summary.service}</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-label">Your Referrals</span>
                      <span className="summary-value">{summary.yourReferrals}</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-label">Active Referrals</span>
                      <span className="summary-value">{summary.activeReferrals}</span>
                    </div>
                    <div className="summary-row">
                      <span className="summary-label">Total Ref. Earnings</span>
                      <span className="summary-value">{summary.totalRefEarnings}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted">No summary data available.</p>
                )}
              </section>

              <section role="region" aria-label="Share referral" className="card-box share-section flex-1">
                <h2 className="card-title">Refer friends and earn more</h2>
                
                <div className="share-group">
                  <span className="label" style={{ marginBottom: '2px' }}>Your Referral Link</span>
                  <div className="share-input-row">
                    <input 
                      type="text" 
                      readOnly 
                      className="share-input-field" 
                      value={share.link || ''} 
                    />
                    <button 
                      onClick={copyLink} 
                      className="copy-btn"
                      type="button"
                    >
                      Copy
                    </button>
                    {copiedLink && <span className="copied-msg">Copied!</span>}
                  </div>
                </div>

                <div className="share-group">
                  <span className="label" style={{ marginBottom: '2px' }}>Your Referral Code</span>
                  <div className="share-input-row">
                    <input 
                      type="text" 
                      readOnly 
                      className="share-input-field" 
                      value={share.code || ''} 
                    />
                    <button 
                      onClick={copyCode} 
                      className="copy-btn"
                      type="button"
                    >
                      Copy
                    </button>
                    {copiedCode && <span className="copied-msg">Copied!</span>}
                  </div>
                </div>
              </section>
            </div>

            <section className="card-box" style={{ marginBottom: '20px' }}>
              <h2 className="card-title">All referrals</h2>
              
              <div className="table-header-row">
                <div>
                  <input 
                    type="text" 
                    placeholder="Name or service…" 
                    aria-label="Search referrals"
                    className="search-bar"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div>
                  <label className="sort-label">
                    Sort by date
                    <select 
                      className="sort-select"
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                    >
                      <option value="desc">Newest first</option>
                      <option value="asc">Oldest first</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Service</th>
                      <th>Date</th>
                      <th>Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading && referrals.length === 0 ? (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>
                          <span className="text-muted">Filtering list...</span>
                        </td>
                      </tr>
                    ) : referrals.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="empty-state">No matching entries</td>
                      </tr>
                    ) : (
                      paginatedReferrals.map((ref) => (
                        <tr 
                          key={ref.id} 
                          className="clickable-row"
                          onClick={() => navigate(`/referral/${ref.id}`)}
                        >
                          <td style={{ fontWeight: 'bold' }}>{ref.name}</td>
                          <td>{ref.serviceName || ref.service}</td>
                          <td>{ref.date ? ref.date.split('-').join('/') : ''}</td>
                          <td style={{ fontWeight: 'bold', color: '#10b981' }}>
                            {ref.profit !== undefined && ref.profit !== null ? '$' + Number(ref.profit).toLocaleString('en-US') : ''}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {referrals.length > 0 && (
                <div className="pagination-row">
                  <div>
                    Showing {start + 1}–{Math.min(start + limit, referrals.length)} of {referrals.length} entries
                  </div>
                  
                  <div className="page-controls">
                    <button 
                      onClick={() => setPage(p => Math.max(p - 1, 1))}
                      disabled={page === 1}
                      className="page-btn"
                      type="button"
                    >
                      Previous
                    </button>
                    
                    {pageNumbers.map((pageNum) => (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`page-btn ${page === pageNum ? 'active' : ''}`}
                        type="button"
                      >
                        {pageNum}
                      </button>
                    ))}
                    
                    <button 
                      onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                      disabled={page === totalPages}
                      className="page-btn"
                      type="button"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Dashboard;
