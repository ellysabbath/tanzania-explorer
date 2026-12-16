import { useState, useRef } from 'react';
import {
  Upload, FileText, IdCard, Briefcase, User as UserIcon,
  CheckCircle, X, AlertTriangle, Info, XCircle, Clock,
} from 'lucide-react';
import {
  fileToDataUrl, formatBytes, MAX_DOC_MB, validateFileSize,
} from '../lib/fileUpload';
import { uid } from '../lib/utils';
import type { HostVerification, IdentityDocument, IDType } from '../types';

interface Props {
  value: Partial<HostVerification>;
  onChange: (v: Partial<HostVerification>) => void;
}

export default function HostVerificationForm({ value, onChange }: Props) {
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const idInputRef = useRef<HTMLInputElement>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);

  const idType: IDType = value.idType ?? 'nin';

  /* ---- upload ID document ---- */
  const handleIdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFileSize(file, MAX_DOC_MB);
    if (err) {
      setError(err);
      return;
    }
    setUploading(true);
    setError('');
    try {
      const { dataUrl, fileName, fileSize } = await fileToDataUrl(file);
      const idDoc: IdentityDocument = {
        id: uid(),
        type: idType,
        number: value.idNumber ?? '',
        fileName,
        fileData: dataUrl,
        fileSize,
        uploadedAt: new Date().toISOString(),
        status: 'pending',
      };
      onChange({ ...value, idDocument: idDoc });
    } catch {
      setError('Failed to read ID document');
    } finally {
      setUploading(false);
      if (idInputRef.current) idInputRef.current.value = '';
    }
  };

  /* ---- upload business attachments ---- */
  const handleAttachmentUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    setError('');
    try {
      const uploaded: IdentityDocument[] = [];
      for (const file of files) {
        const err = validateFileSize(file, MAX_DOC_MB);
        if (err) {
          setError(err);
          continue;
        }
        const { dataUrl, fileName, fileSize } = await fileToDataUrl(file);
        uploaded.push({
          id: uid(),
          type: 'nin', // generic for attachments
          number: '',
          fileName,
          fileData: dataUrl,
          fileSize,
          uploadedAt: new Date().toISOString(),
          status: 'pending',
        });
      }
      onChange({
        ...value,
        businessAttachments: [...(value.businessAttachments ?? []), ...uploaded],
      });
    } catch {
      setError('Failed to read attachments');
    } finally {
      setUploading(false);
      if (attachmentInputRef.current) attachmentInputRef.current.value = '';
    }
  };

  const removeAttachment = (id: string) => {
    onChange({
      ...value,
      businessAttachments: (value.businessAttachments ?? []).filter(
        (a) => a.id !== id
      ),
    });
  };

  const removeIdDoc = () => {
    onChange({ ...value, idDocument: undefined });
  };

  return (
    <div className="space-y-5 p-4 bg-savanna-50 rounded-2xl border border-savanna-200">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-savanna-600 text-white flex items-center justify-center">
          <IdCard size={16} />
        </div>
        <div>
          <h3 className="font-bold text-sm text-savanna-900">
            Identity Verification
          </h3>
          <p className="text-[11px] text-slate-500">
            Required for hosts operating on the platform
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-xl flex items-start gap-2">
          <AlertTriangle size={14} className="shrink-0 mt-0.5" />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            className="shrink-0"
          >
            <X size={12} />
          </button>
        </div>
      )}

      {/* ---- ID Type ---- */}
      <div>
        <label className="block text-xs font-semibold text-savanna-900 mb-2">
          ID Type <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { value: 'nin' as const, label: 'NIN (Tanzanian)', desc: 'National ID number' },
              { value: 'passport' as const, label: 'Passport', desc: 'For international hosts' },
            ]
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange({ ...value, idType: opt.value })}
              className={`p-3 rounded-xl border-2 text-left transition ${
                idType === opt.value
                  ? 'border-savanna-500 bg-white'
                  : 'border-savanna-200 bg-white hover:border-savanna-300'
              }`}
            >
              <div className="font-semibold text-sm text-savanna-900">
                {opt.label}
              </div>
              <div className="text-[10px] text-slate-500">{opt.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* ---- ID Number ---- */}
      <div>
        <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
          {idType === 'nin' ? 'NIN Number' : 'Passport Number'}{' '}
          <span className="text-red-500">*</span>
        </label>
        <input
          value={value.idNumber ?? ''}
          onChange={(e) => onChange({ ...value, idNumber: e.target.value })}
          placeholder={
            idType === 'nin'
              ? 'e.g. 19900101-12345-00001-12'
              : 'e.g. A12345678'
          }
          className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
        />
      </div>

      {/* ---- ID Document Upload ---- */}
      <div>
        <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
          ID Document Scan/Photo <span className="text-red-500">*</span>
        </label>

        {value.idDocument ? (
          <div className="relative rounded-xl overflow-hidden border border-savanna-200 bg-white">
            <img
              src={value.idDocument.fileData}
              alt="ID document"
              className="w-full h-40 object-cover"
            />
            <div className="absolute top-2 right-2 flex gap-1.5">
              <button
                type="button"
                onClick={() => idInputRef.current?.click()}
                className="p-1.5 rounded-lg bg-white/90 text-savanna-700 hover:bg-white shadow-sm"
                title="Replace"
              >
                <Upload size={14} />
              </button>
              <button
                type="button"
                onClick={removeIdDoc}
                className="p-1.5 rounded-lg bg-white/90 text-red-600 hover:bg-white shadow-sm"
                title="Remove"
              >
                <X size={14} />
              </button>
            </div>
            <div className="absolute bottom-2 left-2 text-[10px] bg-black/60 text-white px-2 py-0.5 rounded-full">
              {value.idDocument.fileName} · {formatBytes(value.idDocument.fileSize)}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => idInputRef.current?.click()}
            disabled={uploading}
            className="w-full h-32 border-2 border-dashed border-savanna-300 rounded-xl flex flex-col items-center justify-center gap-1 hover:border-savanna-500 hover:bg-savanna-100 transition disabled:opacity-50 bg-white"
          >
            <Upload size={24} className="text-savanna-400" />
            <span className="text-sm font-semibold text-savanna-800">
              {uploading ? 'Uploading...' : 'Click to upload ID document'}
            </span>
            <span className="text-[10px] text-slate-500">
              JPG, PNG, or PDF · max {MAX_DOC_MB}MB
            </span>
          </button>
        )}

        <input
          ref={idInputRef}
          type="file"
          accept="image/*,.pdf"
          onChange={handleIdUpload}
          className="hidden"
        />
      </div>

      {/* ---- Business Attachments ---- */}
      <div>
        <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
          Business Attachments{' '}
          <span className="text-slate-400 font-normal text-[10px]">
            (TIN cert, business license, etc.)
          </span>
        </label>

        {(value.businessAttachments ?? []).length > 0 && (
          <div className="space-y-2 mb-2">
            {(value.businessAttachments ?? []).map((att) => (
              <div
                key={att.id}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-savanna-200"
              >
                <FileText size={16} className="text-savanna-600 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-savanna-900 truncate">
                    {att.fileName}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {formatBytes(att.fileSize)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeAttachment(att.id)}
                  className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 shrink-0"
                  aria-label="Remove attachment"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => attachmentInputRef.current?.click()}
          disabled={uploading}
          className="w-full py-2.5 border-2 border-dashed border-savanna-300 rounded-xl flex items-center justify-center gap-2 hover:border-savanna-500 hover:bg-savanna-100 transition disabled:opacity-50 bg-white text-sm font-semibold text-savanna-800"
        >
          <Upload size={16} />
          {uploading ? 'Uploading...' : 'Add business attachments'}
        </button>

        <input
          ref={attachmentInputRef}
          type="file"
          accept="image/*,.pdf"
          multiple
          onChange={handleAttachmentUpload}
          className="hidden"
        />
      </div>

      {/* ---- Experience & Bio ---- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
            Years of Experience <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min={0}
            value={value.experienceYears ?? 0}
            onChange={(e) =>
              onChange({ ...value, experienceYears: Number(e.target.value) })
            }
            className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
          Bio / About You <span className="text-red-500">*</span>
        </label>
        <textarea
          value={value.bio ?? ''}
          onChange={(e) => onChange({ ...value, bio: e.target.value })}
          rows={3}
          placeholder="Tell guests about your property, experience, and what makes you unique..."
          className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
          Previous Work <span className="text-slate-400 font-normal text-[10px]">(optional)</span>
        </label>
        <textarea
          value={value.previousWork ?? ''}
          onChange={(e) => onChange({ ...value, previousWork: e.target.value })}
          rows={2}
          placeholder="e.g. Managed 3 lodges in Arusha, 5 years with safari operators..."
          className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
        />
      </div>

      {/* ---- Info footer ---- */}
      <div className="bg-white rounded-xl p-3 text-xs text-slate-600 flex items-start gap-2 border border-savanna-200">
        <Info size={14} className="text-savanna-600 shrink-0 mt-0.5" />
        <div>
          Your verification will be reviewed by the admin team. You'll be notified
          once approved. All documents are stored securely and only used for
          identity verification.
        </div>
      </div>
    </div>
  );
}