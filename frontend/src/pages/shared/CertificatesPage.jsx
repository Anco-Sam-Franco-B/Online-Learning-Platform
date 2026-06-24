import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Award, Shield, Search, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { certificateService } from '../../services/certificateService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function CertificatesPage() {
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifyCode, setVerifyCode] = useState('');
  const [verification, setVerification] = useState(null);
  const [verifying, setVerifying] = useState(false);

  const isAdmin = role === 'super_admin' || role === 'admin';

  useEffect(() => {
    fetchCertificates();
  }, []);

  async function fetchCertificates() {
    setLoading(true);
    try {
      const res = isAdmin ? await certificateService.listAll() : await certificateService.myCertificates();
      setCertificates(res.data || []);
    } catch {
      setCertificates([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify() {
    if (!verifyCode.trim()) { toast.error('Enter a certificate code'); return; }
    setVerifying(true);
    setVerification(null);
    try {
      const res = await certificateService.verify(verifyCode.trim());
      setVerification({ success: true, data: res.data });
    } catch (err) {
      setVerification({ success: false, message: err.response?.data?.message || 'Invalid or expired certificate' });
    } finally {
      setVerifying(false);
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Certificates</h1>
      </div>

      <div className="card mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Verify Certificate</h2>
        <div className="flex gap-2">
          <input value={verifyCode} onChange={e => setVerifyCode(e.target.value)} placeholder="Enter certificate code" className="input-field flex-1"
            onKeyDown={e => e.key === 'Enter' && handleVerify()} />
          <button onClick={handleVerify} disabled={verifying} className="btn-primary flex items-center gap-2">
            {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Verify
          </button>
        </div>
        {verification && (
          <div className={`mt-4 p-4 rounded-lg ${verification.success ? 'bg-green-50 dark:bg-green-900/20 border border-green-200' : 'bg-red-50 dark:bg-red-900/20 border border-red-200'}`}>
            {verification.success ? (
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-green-800 dark:text-green-200">Valid Certificate</p>
                  <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                    {verification.data?.course_name || verification.data?.title} &middot; {verification.data?.student_name}
                  </p>
                  {verification.data?.issued_at && (
                    <p className="text-xs text-green-600 dark:text-green-400 mt-1">Issued: {new Date(verification.data.issued_at).toLocaleDateString()}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
                <p className="text-red-800 dark:text-red-200">{verification.message}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {certificates.length === 0 ? (
        <div className="text-center py-20">
          <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No certificates yet</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {certificates.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="card flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                  <Award className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{c.course_name || c.title || 'Certificate'}</p>
                  <p className="text-sm text-gray-500">
                    {c.student_name && <span>{c.student_name} &middot; </span>}
                    {c.verification_code && <span className="font-mono text-xs">{c.verification_code}</span>}
                  </p>
                  {c.issued_at && <p className="text-xs text-gray-400 mt-0.5">Issued: {new Date(c.issued_at).toLocaleDateString()}</p>}
                </div>
              </div>
              {isAdmin && c.user && (
                <span className="text-xs text-gray-500">{c.user.first_name} {c.user.last_name}</span>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
