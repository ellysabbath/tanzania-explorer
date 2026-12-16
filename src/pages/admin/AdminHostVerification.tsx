/* ================================================================== */
/*  ADMIN HOST VERIFICATION                                            */
/* ================================================================== */

import { useState } from 'react';
import {
  Shield, CheckCircle, XCircle, Clock, FileText, IdCard,
  User as UserIcon, Building2, Eye, X, AlertTriangle, Info,
  Download, Briefcase,
} from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { formatMoney } from '../../lib/utils';
import type { IdentityDocument } from '../../types';
import AdminPage from './AdminPage';

export default function AdminHostVerification() {
  const { profile, updateVerification } = useHost();
  const [previewDoc, setPreviewDoc] = useState<IdentityDocument | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showReject, setShowReject] = useState(false);

  const v = profile.verification;
  if (!v) {
    return (
      <AdminPage
        title="Host Verification"
        description="Verify host identity and business documents"
        icon={Shield}
      >
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
          <Shield size={40} className="mx-auto text-savanna-300 mb-3" />
          <p className="text-slate-500 text-sm">
            No verification pending for this host.
          </p>
        </div>
      </AdminPage>
    );
  }

  const approveVerification = () => {
    updateVerification({
      verificationStatus: 'verified',
      verifiedAt: new Date().toISOString(),
      rejectionReason: undefined,
    });
  };

  const rejectVerification = () => {
    if (!rejectReason.trim()) return;
    updateVerification({
      verificationStatus: 'rejected',
      rejectionReason: rejectReason.trim(),
      verifiedAt: undefined,
    });
    setShowReject(false);
    setRejectReason('');
  };

  return (
    <AdminPage
      title="Host Verification"
      description={`Reviewing ${profile.businessName}`}
      icon={Shield}
    >
      <div className="space-y-5">
        {/* ---- Header card ---- */}
        <div className="bg-white rounded-2xl border border-savanna-200 p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-savanna-500 to-amber-600 flex items-center justify-center text-white text-2xl font-extrabold shrink-0">
            {profile.businessName[0]}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-extrabold text-lg text-savanna-900">
              {profile.businessName}
            </h2>
            <p className="text-sm text-slate-500">
              {profile.email} · {profile.phone}
            </p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-savanna-100 text-savanna-800">
                Host
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  v.verificationStatus === 'verified'
                    ? 'bg-emerald-100 text-emerald-700'
                    : v.verificationStatus === 'rejected'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {v.verificationStatus === 'verified' && <CheckCircle size={10} />}
                {v.verificationStatus === 'rejected' && <XCircle size={10} />}
                {v.verificationStatus === 'pending' && <Clock size={10} />}
                {v.verificationStatus}
              </span>
            </div>
          </div>
        </div>

        {/* ---- ID info ---- */}
        <div className="bg-white rounded-2xl border border-savanna-200 p-5">
          <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
            <IdCard size={16} className="text-savanna-600" /> Identity
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InfoRow
              label="ID Type"
              value={v.idType === 'nin' ? 'NIN (Tanzanian)' : 'Passport'}
            />
            <InfoRow
              label="ID Number"
              value={<span className="font-mono">{v.idNumber}</span>}
            />
            <InfoRow label="Experience" value={`${v.experienceYears} years`} />
            <InfoRow label="Submitted" value={v.submittedAt ? new Date(v.submittedAt).toLocaleString() : 'N/A'} />
          </div>
        </div>

        {/* ---- ID Document ---- */}
        {v.idDocument && (
          <div className="bg-white rounded-2xl border border-savanna-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-savanna-900 flex items-center gap-2">
                <FileText size={16} className="text-savanna-600" /> ID Document
              </h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(v.idDocument!)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-savanna-50 text-savanna-800 text-xs font-semibold hover:bg-savanna-100 transition"
              >
                <Eye size={13} /> View
              </button>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-savanna-50">
              <IdCard size={20} className="text-savanna-600" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-savanna-900 truncate">
                  {v.idDocument.fileName}
                </div>
                <div className="text-[11px] text-slate-500">
                  Uploaded {new Date(v.idDocument.uploadedAt).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---- Business attachments ---- */}
        {v.businessAttachments && v.businessAttachments.length > 0 && (
          <div className="bg-white rounded-2xl border border-savanna-200 p-5">
            <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
              <Briefcase size={16} className="text-savanna-600" /> Business Attachments
            </h3>
            <div className="space-y-2">
              {v.businessAttachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-savanna-50"
                >
                  <FileText size={16} className="text-savanna-600 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-savanna-900 truncate">
                      {att.fileName}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(att)}
                    className="p-1.5 rounded-lg hover:bg-savanna-100 text-savanna-600"
                  >
                    <Eye size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---- Bio & work ---- */}
        <div className="bg-white rounded-2xl border border-savanna-200 p-5 space-y-4">
          <div>
            <h3 className="font-bold text-sm text-savanna-900 mb-2 flex items-center gap-2">
              <UserIcon size={16} className="text-savanna-600" /> Bio
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{v.bio}</p>
          </div>
          {v.previousWork && (
            <div>
              <h3 className="font-bold text-sm text-savanna-900 mb-2">
                Previous Work
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {v.previousWork}
              </p>
            </div>
          )}
        </div>

        {/* ---- Actions ---- */}
        {v.verificationStatus === 'submitted' && (
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={approveVerification}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
            >
              <CheckCircle size={16} /> Approve Host
            </button>
            <button
              type="button"
              onClick={() => setShowReject(true)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition"
            >
              <XCircle size={16} /> Reject
            </button>
          </div>
        )}

        {v.verificationStatus === 'rejected' && v.rejectionReason && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle size={16} className="text-red-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-red-900 text-sm">Rejection reason</div>
                <p className="text-xs text-red-700 mt-1">{v.rejectionReason}</p>
              </div>
            </div>
          </div>
        )}

        {v.verificationStatus === 'verified' && v.verifiedAt && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-2">
            <CheckCircle size={16} className="text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-emerald-900 text-sm">Verified</div>
              <p className="text-xs text-emerald-700 mt-1">
                Approved on {new Date(v.verifiedAt).toLocaleString()}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Preview modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-[90] bg-black/70 flex items-center justify-center p-3 sm:p-4"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-savanna-200">
              <div className="min-w-0">
                <div className="font-bold text-sm text-savanna-900 truncate">
                  {previewDoc.fileName}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-700 shrink-0"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-slate-100 flex items-center justify-center">
              {previewDoc.fileData.startsWith('data:image/') ? (
                <img
                  src={previewDoc.fileData}
                  alt={previewDoc.fileName}
                  className="max-w-full max-h-full object-contain"
                />
              ) : previewDoc.fileData.startsWith('data:application/pdf') ? (
                <iframe
                  src={previewDoc.fileData}
                  title={previewDoc.fileName}
                  className="w-full h-[70dvh] rounded-lg"
                />
              ) : (
                <p className="text-sm text-slate-600">Preview not available</p>
              )}
            </div>
            <div className="p-4 border-t border-savanna-200 flex gap-2">
              <a
                href={previewDoc.fileData}
                download={previewDoc.fileName}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
              >
                <Download size={16} /> Download
              </a>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject modal */}
      {showReject && (
        <div
          className="fixed inset-0 z-[90] bg-black/60 flex items-center justify-center p-3 sm:p-4"
          onClick={() => setShowReject(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-extrabold text-base text-savanna-900 mb-2">
              Reject Verification
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Provide a reason so the host knows what to fix.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              placeholder="e.g. NIN photo is blurry. Please re-upload."
              className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
            />
            <div className="flex gap-2 mt-4">
              <button
                type="button"
                onClick={() => setShowReject(false)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={rejectVerification}
                disabled={!rejectReason.trim()}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminPage>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold">
        {label}
      </div>
      <div className="text-sm text-savanna-900 font-medium mt-0.5">{value}</div>
    </div>
  );
}