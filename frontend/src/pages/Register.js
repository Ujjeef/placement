import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { GraduationCap, Building2, Shield, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const BRANCHES   = ['CSE','IT','ECE','EEE','MECH','CIVIL','AI&ML','DS','CYBER'];
const INDUSTRIES = ['IT','Finance','Consulting','Manufacturing','Healthcare','Education','E-commerce','Other'];

export default function Register() {
  const [params]  = useSearchParams();
  const initType  = params.get('type') === 'company' ? 'company' : params.get('type') === 'admin' ? 'admin' : 'student';
  const [type, setType]       = useState(initType);
  const [loading, setLoading] = useState(false);
  const [companyDone, setCompanyDone] = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  /* ── Student fields ── */
  const [sForm, setSForm] = useState({
    name: '', email: '', password: '', rollNo: '', branch: 'CSE', cgpa: '', phone: ''
  });

  /* ── Company fields ── */
  const [cForm, setCForm] = useState({
    companyName: '', email: '', password: '', industry: 'IT',
    contactName: '', contactDesignation: '', contactPhone: ''
  });

  /* ── Admin fields ── */
  const [aForm, setAForm] = useState({
    name: '', email: '', password: '', phone: '', designation: '', department: '', secretKey: ''
  });

  /* ── Handlers ── */
  const handleStudent = async (e) => {
    e.preventDefault();
    const { name, email, password, rollNo, branch, cgpa, phone } = sForm;
    if (!name || !email || !password || !rollNo || !cgpa) return toast.error('Fill all required fields');
    if (parseFloat(cgpa) < 0 || parseFloat(cgpa) > 10) return toast.error('CGPA must be 0–10');
    setLoading(true);
    try {
      const { data } = await authAPI.registerStudent({ name, email, password, rollNo, branch, cgpa: parseFloat(cgpa), phone });
      login(data.data.student, data.data.token);
      toast.success('Registered! Waiting for admin verification.');
      navigate('/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const handleCompany = async (e) => {
    e.preventDefault();
    const { companyName, email, password, industry, contactName, contactDesignation, contactPhone } = cForm;
    if (!companyName || !email || !password || !industry) return toast.error('Fill all required fields');
    setLoading(true);
    try {
      await authAPI.registerCompany({
        companyName, email, password, industry,
        contactPerson: { name: contactName, designation: contactDesignation, phone: contactPhone }
      });
      // Don't log in — show pending verification screen
      setCompanyDone(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const handleAdmin = async (e) => {
    e.preventDefault();
    const { name, email, password, secretKey } = aForm;
    if (!name || !email || !password || !secretKey) return toast.error('Fill all required fields including secret key');
    setLoading(true);
    try {
      const { data } = await authAPI.registerAdmin({ ...aForm });
      login(data.data.user, data.data.token);
      toast.success('Admin account created! Welcome.');
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  /* ── Company pending screen ── */
  if (companyDone) {
    return (
      <div className="auth-page">
        <div className="auth-panel-left">
          <div className="auth-brand">Join<br/>PlaceIT</div>
          <p className="auth-tagline">A unified platform connecting talented students with the companies that need them most.</p>
        </div>
        <div className="auth-panel-right">
          <div className="auth-form-box" style={{ textAlign: 'center' }}>
            <Clock size={56} style={{ color: 'var(--gold)', marginBottom: 16 }} />
            <h2 className="auth-form-title">Registration Submitted!</h2>
            <p style={{ color: '#6b7280', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: 24 }}>
              Your company has been registered successfully.<br />
              An admin will review and verify your account.<br />
              You'll be able to log in once verified.
            </p>
            <div className="alert alert-info" style={{ marginBottom: 24, textAlign: 'left' }}>
              <Clock size={14} />
              <div>
                <strong>What happens next?</strong><br />
                1. Admin receives your registration request<br />
                2. Admin verifies your company details<br />
                3. You get access to login and post jobs
              </div>
            </div>
            <Link
              to="/login"
              className="btn btn-primary btn-lg w-full"
              style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-panel-left">
        <div className="auth-brand">Join<br/>PlaceIT</div>
        <p className="auth-tagline">
          Register to access the placement portal. Students can browse eligible jobs, companies can post openings.
        </p>
        <div className="auth-features">
          {(type === 'student'
            ? ['Complete your academic profile', 'Upload your resume', 'Get matched with eligible jobs', 'Track all applications in one place']
            : type === 'company'
            ? ['Post job openings easily', 'Set eligibility criteria', 'View matched student profiles', 'Manage hiring workflow']
            : ['Verify students and companies', 'Approve job postings', 'Generate placement reports', 'Manage entire placement process']
          ).map(f => (
            <div key={f} className="auth-feature-item">
              <div className="auth-feature-dot" />{f}
            </div>
          ))}
        </div>
      </div>

      <div className="auth-panel-right">
        <div className="auth-form-box">
          <h2 className="auth-form-title">Create Account</h2>
          <p className="auth-form-sub">Choose your account type to get started.</p>

          {/* Type Toggle */}
          <div className="role-tabs" style={{ marginBottom: 24 }}>
            <button className={`role-tab${type === 'student' ? ' active' : ''}`} onClick={() => setType('student')} type="button">
              <GraduationCap size={14} style={{ display: 'inline', marginRight: 5 }} />Student
            </button>
            <button className={`role-tab${type === 'company' ? ' active' : ''}`} onClick={() => setType('company')} type="button">
              <Building2 size={14} style={{ display: 'inline', marginRight: 5 }} />Company
            </button>
            <button className={`role-tab${type === 'admin' ? ' active' : ''}`} onClick={() => setType('admin')} type="button">
              <Shield size={14} style={{ display: 'inline', marginRight: 5 }} />Admin
            </button>
          </div>

          {/* ── Student Form ── */}
          {type === 'student' && (
            <form onSubmit={handleStudent}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" placeholder="Rahul Sharma" value={sForm.name} onChange={e => setSForm(p => ({...p, name: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Roll Number *</label>
                  <input className="form-input" placeholder="CS2024001" value={sForm.rollNo} onChange={e => setSForm(p => ({...p, rollNo: e.target.value.toUpperCase()}))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input className="form-input" type="email" placeholder="you@college.edu" value={sForm.email} onChange={e => setSForm(p => ({...p, email: e.target.value}))} />
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Branch *</label>
                  <select className="form-select" value={sForm.branch} onChange={e => setSForm(p => ({...p, branch: e.target.value}))}>
                    {BRANCHES.map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">CGPA *</label>
                  <input className="form-input" type="number" step="0.01" min="0" max="10" placeholder="8.5" value={sForm.cgpa} onChange={e => setSForm(p => ({...p, cgpa: e.target.value}))} />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-input" placeholder="9876543210" value={sForm.phone} onChange={e => setSForm(p => ({...p, phone: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input className="form-input" type="password" placeholder="Min. 6 characters" value={sForm.password} onChange={e => setSForm(p => ({...p, password: e.target.value}))} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
                {loading ? 'Creating Account…' : 'Register as Student'}
              </button>
            </form>
          )}

          {/* ── Company Form ── */}
          {type === 'company' && (
            <form onSubmit={handleCompany}>
              <div className="form-group">
                <label className="form-label">Company Name *</label>
                <input className="form-input" placeholder="Tech Corp Pvt. Ltd." value={cForm.companyName} onChange={e => setCForm(p => ({...p, companyName: e.target.value}))} />
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-input" type="email" placeholder="hr@company.com" value={cForm.email} onChange={e => setCForm(p => ({...p, email: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Industry *</label>
                  <select className="form-select" value={cForm.industry} onChange={e => setCForm(p => ({...p, industry: e.target.value}))}>
                    {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Contact Person</label>
                  <input className="form-input" placeholder="HR Manager name" value={cForm.contactName} onChange={e => setCForm(p => ({...p, contactName: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Designation</label>
                  <input className="form-input" placeholder="Senior HR" value={cForm.contactDesignation} onChange={e => setCForm(p => ({...p, contactDesignation: e.target.value}))} />
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Contact Phone</label>
                  <input className="form-input" placeholder="9876543210" value={cForm.contactPhone} onChange={e => setCForm(p => ({...p, contactPhone: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input className="form-input" type="password" placeholder="Min. 6 characters" value={cForm.password} onChange={e => setCForm(p => ({...p, password: e.target.value}))} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
                {loading ? 'Registering…' : 'Register Company'}
              </button>
            </form>
          )}

          {/* ── Admin Form ── */}
          {type === 'admin' && (
            <form onSubmit={handleAdmin}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" placeholder="John Doe" value={aForm.name} onChange={e => setAForm(p => ({...p, name: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Designation</label>
                  <input className="form-input" placeholder="Placement Officer" value={aForm.designation} onChange={e => setAForm(p => ({...p, designation: e.target.value}))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input className="form-input" type="email" placeholder="admin@college.edu" value={aForm.email} onChange={e => setAForm(p => ({...p, email: e.target.value}))} />
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-input" placeholder="9876543210" value={aForm.phone} onChange={e => setAForm(p => ({...p, phone: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <input className="form-input" placeholder="CSE Dept." value={aForm.department} onChange={e => setAForm(p => ({...p, department: e.target.value}))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input className="form-input" type="password" placeholder="Min. 6 characters" value={aForm.password} onChange={e => setAForm(p => ({...p, password: e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Admin Secret Key *</label>
                <input className="form-input" type="password" placeholder="Enter secret key provided by super admin" value={aForm.secretKey} onChange={e => setAForm(p => ({...p, secretKey: e.target.value}))} />
                <small style={{ color: '#6b7280', fontSize: '0.78rem' }}>Contact your super admin for the secret key</small>
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
                {loading ? 'Creating Account…' : 'Create Admin Account'}
              </button>
            </form>
          )}

          <p style={{ textAlign: 'center', fontSize: '0.88rem', color: '#6b7280', marginTop: 20 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--gold)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}