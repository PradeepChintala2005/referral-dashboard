import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Cookies from 'js-cookie';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function ReferralDetails() {
  const { id } = useParams();
  const [referral, setReferral] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDetails() {
      setLoading(true);
      setError('');
      const token = Cookies.get('jwt_token');

      try {
        const res = await fetch(`https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals?id=${id}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!res.ok) {
          setError('Failed to load referral details');
          setLoading(false);
          return;
        }

        const body = await res.json();
        
        if (body.success && body.data) {
          const d = body.data;
          let match = null;

          if (d.id !== undefined && String(d.id) === String(id)) {
            match = d;
          } else if (d.referral && String(d.referral.id) === String(id)) {
            match = d.referral;
          } else if (d.referrals && Array.isArray(d.referrals)) {
            for (let i = 0; i < d.referrals.length; i++) {
              if (String(d.referrals[i].id) === String(id)) {
                match = d.referrals[i];
                break;
              }
            }
          }

          if (match) {
            setReferral(match);
          } else {
            setError('Referral not found');
          }
        } else {
          setError('Referral not found');
        }
      } catch (err) {
        setError('Failed to connect to the server');
      } finally {
        setLoading(false);
      }
    }

    loadDetails();
  }, [id]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      
      <main className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {loading ? (
          <div className="loading-box">
            <div className="spinner"></div>
            <p>Loading referral details...</p>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h1 className="page-title" style={{ color: '#ef4444', marginBottom: '1.5rem' }}>Referral not found</h1>
            <p className="text-muted" style={{ marginBottom: '2rem' }}>
              We couldn't retrieve the details for this referral. It might not exist or the URL is invalid.
            </p>
            <Link to="/" className="back-btn" aria-label="Back to dashboard">
              <span>← Back to dashboard</span>
            </Link>
          </div>
        ) : (
          <div className="detail-card">
            <div className="detail-header">
              <h1 className="page-title" style={{ margin: '0 0 10px 0' }}>Referral Details</h1>
              <h2 className="detail-partner-name" style={{ margin: 0, fontSize: '18px', color: '#555555' }}>
                {referral.name}
              </h2>
            </div>

            <dl className="detail-list">
              <div className="detail-row">
                <dt className="detail-label">Referral ID</dt>
                <dd className="detail-value">{referral.id}</dd>
              </div>

              <div className="detail-row">
                <dt className="detail-label">Service Name</dt>
                <dd className="detail-value">{referral.serviceName || referral.service}</dd>
              </div>

              <div className="detail-row">
                <dt className="detail-label">Date</dt>
                <dd className="detail-value">{referral.date ? referral.date.split('-').join('/') : ''}</dd>
              </div>

              <div className="detail-row" style={{ gridColumn: 'span 2' }}>
                <dt className="detail-label">Profit</dt>
                <dd className="detail-value" style={{ color: '#10b981', fontSize: '20px', fontWeight: 'bold' }}>
                  {referral.profit !== undefined && referral.profit !== null ? '$' + Number(referral.profit).toLocaleString('en-US') : ''}
                </dd>
              </div>
            </dl>

            <div style={{ borderTop: '1px solid #eeeeee', paddingTop: '15px', marginTop: '15px' }}>
              <Link to="/" className="back-btn" aria-label="Back to dashboard">
                <span>← Back to dashboard</span>
              </Link>
            </div>
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
}

export default ReferralDetails;
