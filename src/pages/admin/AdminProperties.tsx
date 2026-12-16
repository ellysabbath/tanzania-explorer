import { useState } from 'react';
import {
  BedDouble, MapPin, FileText, CheckCircle, XCircle, Clock,
  Paperclip, Eye, Download, Filter, X, Building2, User as UserIcon,
} from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { usePayments } from '../../context/PaymentContext';
import { places } from '../../data/demoData';
import { formatMoney, formatBytes as _formatBytes } from '../../lib/utils';
import { formatBytes } from '../../lib/fileUpload';
import type { HostProperty, GovDocument } from '../../types';

export default function AdminProperties() {
  const { properties, updateProperty } = useHost();
  const { isPropertyPaid } = usePayments();
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [previewDoc, setPreviewDoc] = useState<GovDocument | null>(null);

  const filtered = properties.filter((p) => statusFilter === 'all' || p.status === statusFilter);

  const approveProperty = (p: HostProperty) => {
    updateProperty({ ...p, status: 'approved' });
  };

  const rejectProperty = (p: HostProperty) => {
    if (confirm(`Reject ${p.name}?`)) {
      updateProperty({ ...p, status: 'rejected' });
    }
  };

  const approveDoc = (p: HostProperty, docId: string) => {
    updateProperty({
      ...p,
      governmentDocs: p.governmentDocs.map((d) =>
        d.id === docId ? { ...d, status: 'verified' as const } : d
      ),
    });
  };

  const rejectDoc = (p: HostProperty, docId: string) => {
    updateProperty({
      ...p,
      governmentDocs: p.governmentDocs.map((d) =>
        d.id === docId ? { ...d, status: 'rejected' as const } : d
      ),
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-lg sm:text-xl text-savanna-900 flex items-center gap-2">
            <BedDouble size={20} className="text-savanna-600" /> All Properties
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Verify government documents and approve properties
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="px-3 py-2 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400 self-start sm:self-auto"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
          <BedDouble size={40} className="mx-auto text-savanna-300 mb-3" />
          <p className="text-slate-500 text-sm">No properties match this filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => {
            const place = places.find((pl) => pl.id === p.placeId);
            const paid = isPropertyPaid(p.id);
            return (
              <div key={p.id} className="bg-white rounded-2xl border border-savanna-200 p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Image */}
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full sm:w-24 h-40 sm:h-24 rounded-xl object-cover shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    {/* Header row */}
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm sm:text-base text-savanna-900">
                          {p.name}
                        </h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin size={12} /> Near {place?.name} · {p.type}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            paid
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {paid ? '✓ Paid' : '⚠ Unpaid'}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            p.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-700'
                              : p.status === 'pending'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                    </div>

                    {/* Basic info */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-xs">
                      <div className="bg-savanna-50 rounded-lg p-2">
                        <div className="text-slate-500">Price/night</div>
                        <div className="font-bold text-savanna-900">
                          {formatMoney(p.pricePerNight, 'USD')}
                        </div>
                      </div>
                      <div className="bg-savanna-50 rounded-lg p-2">
                        <div className="text-slate-500">Rooms</div>
                        <div className="font-bold text-savanna-900">{p.rooms}</div>
                      </div>
                      <div className="bg-savanna-50 rounded-lg p-2">
                        <div className="text-slate-500">Max guests</div>
                        <div className="font-bold text-savanna-900">{p.maxGuests}</div>
                      </div>
                      <div className="bg-savanna-50 rounded-lg p-2">
                        <div className="text-slate-500">Docs</div>
                        <div className="font-bold text-savanna-900">
                          {p.governmentDocs.length} attached
                        </div>
                      </div>
                    </div>

                    {/* Government documents */}
                    <div className="mt-3">
                      <div className="text-xs font-semibold text-savanna-900 mb-2 flex items-center gap-1">
                        <FileText size={14} /> Government Documents
                      </div>
                      {p.governmentDocs.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No documents attached</p>
                      ) : (
                        <div className="space-y-1.5">
                          {p.governmentDocs.map((doc) => (
                            <div
                              key={doc.id}
                              className="flex items-center gap-2 p-2 rounded-lg bg-savanna-50"
                            >
                              <Paperclip size={14} className="text-savanna-600 shrink-0" />
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-semibold text-savanna-900 truncate">
                                  {doc.name}
                                </div>
                                <div className="text-[10px] text-slate-500 truncate">
                                  {doc.fileName}
                                  {doc.fileSize > 0 && ` · ${formatBytes(doc.fileSize)}`}
                                </div>
                              </div>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0 ${
                                  doc.status === 'verified'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : doc.status === 'rejected'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-amber-100 text-amber-700'
                                }`}
                              >
                                {doc.status}
                              </span>
                              {doc.fileData && (
                                <button
                                  type="button"
                                  onClick={() => setPreviewDoc(doc)}
                                  className="p-1.5 rounded-lg hover:bg-white text-savanna-600 shrink-0"
                                  title="Preview"
                                >
                                  <Eye size={14} />
                                </button>
                              )}
                              {doc.status === 'pending' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => approveDoc(p, doc.id)}
                                    className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600 shrink-0"
                                    title="Approve document"
                                  >
                                    <CheckCircle size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => rejectDoc(p, doc.id)}
                                    className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 shrink-0"
                                    title="Reject document"
                                  >
                                    <XCircle size={14} />
                                  </button>
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    {p.status === 'pending' && (
                      <div className="flex gap-2 mt-4">
                        <button
                          type="button"
                          onClick={() => approveProperty(p)}
                          disabled={!paid}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          title={!paid ? 'Host must pay before approval' : ''}
                        >
                          <CheckCircle size={14} /> Approve Property
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectProperty(p)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 text-red-600 text-xs sm:text-sm font-semibold hover:bg-red-50 transition"
                        >
                          <XCircle size={14} /> Reject
                        </button>
                        {!paid && (
                          <span className="text-xs text-red-600 self-center ml-2">
                            ⚠ Host must pay first
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Document preview modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-3 sm:p-4"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-savanna-200">
              <div className="min-w-0">
                <div className="font-bold text-sm text-savanna-900 truncate">{previewDoc.name}</div>
                <div className="text-xs text-slate-500 truncate">{previewDoc.fileName}</div>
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
                <img src={previewDoc.fileData} alt={previewDoc.name} className="max-w-full max-h-full object-contain" />
              ) : previewDoc.fileData.startsWith('data:application/pdf') ? (
                <iframe src={previewDoc.fileData} title={previewDoc.name} className="w-full h-[70dvh] rounded-lg" />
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
    </div>
  );
}