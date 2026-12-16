/* ================================================================== */
/*  HOST PROPERTIES PAGE — full rewrite                                */
/* ================================================================== */

import { useState, useRef, useEffect } from 'react';
import {
  BedDouble, Plus, Edit, Trash2, MapPin, X, Save, Home, Users, Receipt,
  Upload, Image as ImageIcon, FileText, CheckCircle, XCircle, Paperclip,
  Eye, Download,
} from 'lucide-react';
import { useHost } from '../../context/HostContext';
import { useApp } from '../../context/AppContext';
import { places } from '../../data/demoData';
import {
  propertyTypes,
  amenityOptions,
  featureOptions,
  govDocTypes,
} from '../../data/hostData';
import {
  fileToDataUrl,
  formatBytes,
  MAX_IMAGE_MB,
  MAX_DOC_MB,
  validateFileSize,
} from '../../lib/fileUpload';
import { formatMoney, uid } from '../../lib/utils';
import type { HostProperty, GovDocument } from '../../types';

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function HostProperties() {
  const { properties, addProperty, updateProperty, deleteProperty } = useHost();
  const { currency } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<HostProperty | null>(null);

  /* ---- open / close handlers ---- */
  const openAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (p: HostProperty) => {
    setEditing(p);
    setShowForm(true);
  };

  const closeModal = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSave = (p: HostProperty) => {
    if (editing) updateProperty(p);
    else addProperty(p);
    closeModal();
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-bold text-lg sm:text-xl text-savanna-900">
            My Properties ({properties.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage your lodges, hostels, homestays & camps
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-savanna-600 text-white text-xs sm:text-sm font-semibold hover:bg-savanna-700 transition"
        >
          <Plus size={16} /> Add Property
        </button>
      </div>

      {/* Empty state */}
      {properties.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-savanna-300">
          <BedDouble size={40} className="mx-auto text-savanna-300 mb-3" />
          <p className="text-slate-500 text-sm mb-3">No properties yet.</p>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
          >
            <Plus size={16} /> Register First Property
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {properties.map((p) => (
            <PropertyCard
              key={p.id}
              property={p}
              currency={currency}
              onEdit={() => openEdit(p)}
              onDelete={() => {
                if (confirm(`Delete ${p.name}?`)) deleteProperty(p.id);
              }}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      {(showForm || editing) && (
        <PropertyFormModal
          property={editing}
          onClose={closeModal}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

/* ================================================================== */
/*  PROPERTY CARD                                                      */
/* ================================================================== */

function PropertyCard({
  property: p,
  currency,
  onEdit,
  onDelete,
}: {
  property: HostProperty;
  currency: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const place = places.find((pl) => pl.id === p.placeId);
  const propCost =
    p.monthlyCosts.staff +
    p.monthlyCosts.utilities +
    p.monthlyCosts.maintenance +
    p.monthlyCosts.supplies +
    p.monthlyCosts.marketing +
    p.monthlyCosts.other;

  return (
    <div className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4">
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Cover image */}
        <img
          src={p.image}
          alt={p.name}
          className="w-full sm:w-24 h-40 sm:h-24 rounded-xl object-cover shrink-0 bg-savanna-50"
        />

        <div className="flex-1 min-w-0">
          {/* Title + status */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base text-savanna-900">
                {p.name}
              </h3>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin size={12} /> Near {place?.name} · {p.type}
              </p>
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shrink-0 ${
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

          {/* Description */}
          <p className="text-xs text-slate-600 mt-2 line-clamp-2">
            {p.description}
          </p>

          {/* Stats grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-xs">
            <div className="bg-savanna-50 rounded-lg p-2">
              <div className="text-slate-500">Price/night</div>
              <div className="font-bold text-savanna-900">
                {formatMoney(p.pricePerNight, currency)}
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
            <div className="bg-red-50 rounded-lg p-2">
              <div className="text-slate-500">Monthly costs</div>
              <div className="font-bold text-red-700">
                {formatMoney(propCost, currency)}
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {p.amenities.slice(0, 6).map((a) => (
              <span
                key={a}
                className="text-[10px] bg-savanna-50 text-savanna-800 px-2 py-0.5 rounded-full"
              >
                {a}
              </span>
            ))}
            {p.amenities.length > 6 && (
              <span className="text-[10px] text-slate-500">
                +{p.amenities.length - 6} more
              </span>
            )}
          </div>

          {/* Features */}
          {p.features.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {p.features.slice(0, 4).map((f) => (
                <span
                  key={f}
                  className="text-[10px] bg-ocean-50 text-ocean-800 px-2 py-0.5 rounded-full"
                >
                  ⭐ {f}
                </span>
              ))}
            </div>
          )}

          {/* Government documents status */}
          <div className="mt-3 pt-3 border-t border-savanna-100">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
                <FileText size={12} /> Government Docs
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  p.verificationStatus === 'verified'
                    ? 'bg-emerald-100 text-emerald-700'
                    : p.verificationStatus === 'submitted'
                    ? 'bg-amber-100 text-amber-700'
                    : p.verificationStatus === 'rejected'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {p.verificationStatus === 'incomplete' && 'Incomplete'}
                {p.verificationStatus === 'submitted' && 'Pending'}
                {p.verificationStatus === 'verified' && '✓ Verified'}
                {p.verificationStatus === 'rejected' && '✗ Rejected'}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {p.governmentDocs.length === 0 ? (
                <span className="text-[10px] text-slate-400 italic">
                  No documents attached
                </span>
              ) : (
                <>
                  {p.governmentDocs.slice(0, 4).map((doc) => (
                    <span
                      key={doc.id}
                      className={`text-[10px] px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                        doc.status === 'verified'
                          ? 'bg-emerald-50 text-emerald-700'
                          : doc.status === 'rejected'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      <Paperclip size={10} /> {doc.name}
                    </span>
                  ))}
                  {p.governmentDocs.length > 4 && (
                    <span className="text-[10px] text-slate-500">
                      +{p.governmentDocs.length - 4} more
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-savanna-50 text-savanna-800 text-xs font-semibold hover:bg-savanna-100 transition"
            >
              <Edit size={14} /> Edit
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 transition"
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  PROPERTY FORM MODAL                                                */
/* ================================================================== */

function PropertyFormModal({
  property,
  onClose,
  onSave,
}: {
  property: HostProperty | null;
  onClose: () => void;
  onSave: (p: HostProperty) => void;
}) {
  const [form, setForm] = useState<HostProperty>(
    property || makeEmptyProperty()
  );
  const [error, setError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<GovDocument | null>(null);

  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const pendingDocTypeRef = useRef<GovDocument['type']>('tin');

  /* ---- ESC key + body scroll lock ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (previewDoc) setPreviewDoc(null);
        else onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, previewDoc]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  /* ================================================================ */
  /*  IMAGE HANDLERS                                                  */
  /* ================================================================ */

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFileSize(file, MAX_IMAGE_MB);
    if (err) {
      setError(err);
      return;
    }
    setUploadingImage(true);
    setError('');
    try {
      const { dataUrl } = await fileToDataUrl(file);
      setForm((f) => ({ ...f, image: dataUrl }));
    } catch {
      setError('Failed to read image');
    } finally {
      setUploadingImage(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const handleGalleryUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploadingImage(true);
    setError('');
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const err = validateFileSize(file, MAX_IMAGE_MB);
        if (err) {
          setError(err);
          continue;
        }
        const { dataUrl } = await fileToDataUrl(file);
        uploaded.push(dataUrl);
      }
      setForm((f) => ({ ...f, images: [...f.images, ...uploaded] }));
    } catch {
      setError('Failed to read images');
    } finally {
      setUploadingImage(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const removeGalleryImage = (idx: number) => {
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));
  };

  /* ================================================================ */
  /*  DOCUMENT HANDLERS                                               */
  /* ================================================================ */

  const triggerDocUpload = (type: GovDocument['type']) => {
    pendingDocTypeRef.current = type;
    docInputRef.current?.click();
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFileSize(file, MAX_DOC_MB);
    if (err) {
      setError(err);
      return;
    }
    setUploadingDoc(true);
    setError('');
    try {
      const { dataUrl, fileName, fileSize } = await fileToDataUrl(file);
      const docType = pendingDocTypeRef.current;
      const label =
        govDocTypes.find((t) => t.value === docType)?.label ?? 'Document';
      const newDoc: GovDocument = {
        id: uid(),
        type: docType,
        name: label,
        fileName,
        fileData: dataUrl,
        fileSize,
        uploadedAt: new Date().toISOString(),
        status: 'pending',
      };
      setForm((f) => ({
        ...f,
        governmentDocs: [...f.governmentDocs, newDoc],
        verificationStatus:
          f.verificationStatus === 'incomplete'
            ? 'submitted'
            : f.verificationStatus,
      }));
    } catch {
      setError('Failed to read document');
    } finally {
      setUploadingDoc(false);
      if (docInputRef.current) docInputRef.current.value = '';
    }
  };

  const removeDoc = (id: string) => {
    setForm((f) => {
      const remaining = f.governmentDocs.filter((d) => d.id !== id);
      return {
        ...f,
        governmentDocs: remaining,
        verificationStatus:
          remaining.length === 0 ? 'incomplete' : f.verificationStatus,
      };
    });
  };

  /* ================================================================ */
  /*  TOGGLES                                                         */
  /* ================================================================ */

  const toggleAmenity = (a: string) =>
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a)
        ? f.amenities.filter((x) => x !== a)
        : [...f.amenities, a],
    }));

  const toggleFeature = (ft: string) =>
    setForm((prev) => ({
      ...prev,
      features: prev.features.includes(ft)
        ? prev.features.filter((x) => x !== ft)
        : [...prev.features, ft],
    }));

  /* ================================================================ */
  /*  SAVE                                                            */
  /* ================================================================ */

  const handleSave = () => {
    if (!form.name.trim()) {
      setError('Property name is required');
      return;
    }
    if (form.pricePerNight <= 0) {
      setError('Price must be greater than 0');
      return;
    }
    if (!form.image) {
      setError('Please upload a cover image');
      return;
    }
    if (form.governmentDocs.length === 0) {
      setError('Please attach at least one government document (TIN / License)');
      return;
    }
    onSave(form);
  };

  /* ================================================================ */
  /*  RENDER                                                          */
  /* ================================================================ */

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-8 max-h-[calc(100dvh-2rem)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-savanna-200 shrink-0">
          <h2 className="font-extrabold text-lg sm:text-xl text-savanna-900">
            {property ? 'Edit Property' : 'Register New Property'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-700"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Error banner */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm px-3 py-2 rounded-xl flex items-start gap-2">
              <XCircle size={16} className="shrink-0 mt-0.5" />
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={() => setError('')}
                className="shrink-0"
                aria-label="Dismiss"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* ============ BASIC INFO ============ */}
          <section>
            <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
              <Home size={16} className="text-savanna-600" /> Basic Information
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                  Property Name *
                </label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Serengeti Safari Lodge"
                  className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                    Property Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        type: e.target.value as HostProperty['type'],
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                  >
                    {propertyTypes.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                    Near Place
                  </label>
                  <select
                    value={form.placeId}
                    onChange={(e) => setForm({ ...form, placeId: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                  >
                    {places.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={3}
                  placeholder="Describe your property..."
                  className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                />
              </div>
            </div>
          </section>

          {/* ============ PHOTOS ============ */}
          <section>
            <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
              <ImageIcon size={16} className="text-savanna-600" /> Photos
            </h3>

            {/* Cover image */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                Cover Image *{' '}
                <span className="text-slate-400 font-normal">
                  (max {MAX_IMAGE_MB}MB)
                </span>
              </label>

              {form.image ? (
                <div className="relative rounded-xl overflow-hidden border border-savanna-200">
                  <img
                    src={form.image}
                    alt="Cover preview"
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-2 right-2 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => coverInputRef.current?.click()}
                      className="p-2 rounded-lg bg-white/90 text-savanna-800 hover:bg-white shadow-sm"
                      title="Replace"
                    >
                      <Upload size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, image: '' })}
                      className="p-2 rounded-lg bg-white/90 text-red-600 hover:bg-white shadow-sm"
                      title="Remove"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="absolute bottom-2 left-2 text-[10px] bg-black/60 text-white px-2 py-0.5 rounded-full">
                    Cover Image
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="w-full h-40 border-2 border-dashed border-savanna-300 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-savanna-500 hover:bg-savanna-50 transition disabled:opacity-50"
                >
                  <Upload size={28} className="text-savanna-400" />
                  <span className="text-sm font-semibold text-savanna-800">
                    {uploadingImage
                      ? 'Uploading...'
                      : 'Click to upload cover image'}
                  </span>
                  <span className="text-xs text-slate-500">
                    JPG, PNG, WebP · max {MAX_IMAGE_MB}MB
                  </span>
                </button>
              )}

              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                onChange={handleCoverUpload}
                className="hidden"
              />
            </div>

            {/* Gallery */}
            <div>
              <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                Gallery Images ({form.images.length}){' '}
                <span className="text-slate-400 font-normal">
                  (optional — multiple)
                </span>
              </label>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-2">
                {form.images.map((img, i) => (
                  <div
                    key={i}
                    className="relative aspect-square rounded-lg overflow-hidden border border-savanna-200 group"
                  >
                    <img
                      src={img}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(i)}
                      className="absolute top-1 right-1 p-1 rounded-md bg-white/90 text-red-600 hover:bg-white opacity-0 group-hover:opacity-100 transition shadow-sm"
                      title="Remove"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="aspect-square rounded-lg border-2 border-dashed border-savanna-300 flex flex-col items-center justify-center gap-1 hover:border-savanna-500 hover:bg-savanna-50 transition disabled:opacity-50"
                >
                  <Plus size={20} className="text-savanna-400" />
                  <span className="text-[10px] font-semibold text-savanna-700">
                    Add
                  </span>
                </button>
              </div>

              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleGalleryUpload}
                className="hidden"
              />
            </div>
          </section>

          {/* ============ CAPACITY & PRICING ============ */}
          <section>
            <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
              <Users size={16} className="text-savanna-600" /> Capacity & Pricing
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                  Rooms
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.rooms}
                  onChange={(e) =>
                    setForm({ ...form, rooms: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                  Max Guests
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.maxGuests}
                  onChange={(e) =>
                    setForm({ ...form, maxGuests: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                  Price/Night
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.pricePerNight}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      pricePerNight: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                />
              </div>
            </div>
          </section>

          {/* ============ AMENITIES ============ */}
          <section>
            <h3 className="font-bold text-sm text-savanna-900 mb-3">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {amenityOptions.map((a) => {
                const active = form.amenities.includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAmenity(a)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                      active
                        ? 'bg-savanna-600 text-white'
                        : 'bg-savanna-50 text-savanna-800 hover:bg-savanna-100'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {a}
                  </button>
                );
              })}
            </div>
          </section>

          {/* ============ FEATURES ============ */}
          <section>
            <h3 className="font-bold text-sm text-savanna-900 mb-3">
              Special Features
            </h3>
            <div className="flex flex-wrap gap-2">
              {featureOptions.map((ft) => {
                const active = form.features.includes(ft);
                return (
                  <button
                    key={ft}
                    type="button"
                    onClick={() => toggleFeature(ft)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                      active
                        ? 'bg-ocean-600 text-white'
                        : 'bg-ocean-50 text-ocean-800 hover:bg-ocean-100'
                    }`}
                  >
                    {active ? '★ ' : ''}
                    {ft}
                  </button>
                );
              })}
            </div>
          </section>

          {/* ============ GOVERNMENT DOCUMENTS ============ */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-savanna-900 flex items-center gap-2">
                <FileText size={16} className="text-savanna-600" />
                Government Attachments *{' '}
                <span className="text-slate-400 font-normal text-xs">
                  ({form.governmentDocs.length} uploaded)
                </span>
              </h3>
            </div>

            <p className="text-xs text-slate-500 mb-3">
              Required for verification. Upload clear scans or photos of your
              official documents. Max {MAX_DOC_MB}MB each.
            </p>

            {/* Doc type chips */}
            <div className="flex flex-wrap gap-2 mb-3">
              {govDocTypes.map((dt) => {
                const uploadedCount = form.governmentDocs.filter(
                  (d) => d.type === dt.value
                ).length;
                const isUploaded = uploadedCount > 0;
                return (
                  <button
                    key={dt.value}
                    type="button"
                    onClick={() => triggerDocUpload(dt.value)}
                    disabled={uploadingDoc}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition disabled:opacity-50 ${
                      isUploaded
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : dt.required
                        ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                        : 'bg-savanna-50 text-savanna-800 hover:bg-savanna-100'
                    }`}
                  >
                    {isUploaded ? (
                      <CheckCircle size={14} />
                    ) : (
                      <Upload size={14} />
                    )}
                    {dt.label}
                    {dt.required && !isUploaded && (
                      <span className="text-red-500">*</span>
                    )}
                    {isUploaded && (
                      <span className="ml-0.5 text-[10px]">
                        ({uploadedCount})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <input
              ref={docInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={handleDocUpload}
              className="hidden"
            />

            {/* Uploaded docs list */}
            {form.governmentDocs.length > 0 ? (
              <div className="space-y-2">
                {form.governmentDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-savanna-200 bg-savanna-50/50"
                  >
                    <div className="w-10 h-10 rounded-lg bg-white border border-savanna-200 flex items-center justify-center shrink-0">
                      <Paperclip size={16} className="text-savanna-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-xs sm:text-sm text-savanna-900 truncate">
                        {doc.name}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate flex items-center gap-2">
                        <span className="truncate">{doc.fileName}</span>
                        <span>·</span>
                        <span className="shrink-0">
                          {doc.fileSize > 0
                            ? formatBytes(doc.fileSize)
                            : 'demo'}
                        </span>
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
                    <div className="flex gap-1 shrink-0">
                      {doc.fileData && (
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="p-1.5 rounded-lg hover:bg-white text-savanna-600"
                          title="Preview"
                        >
                          <Eye size={15} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeDoc(doc.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                        title="Remove"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 border-2 border-dashed border-savanna-300 rounded-xl">
                <FileText size={32} className="mx-auto text-savanna-300 mb-2" />
                <p className="text-xs text-slate-500">
                  No documents uploaded yet. Click a document type above to
                  attach.
                </p>
              </div>
            )}

            {/* Verification status */}
            {form.governmentDocs.length > 0 && (
              <div className="mt-3 flex items-center gap-2 text-xs">
                <span className="text-slate-500">Verification status:</span>
                <span
                  className={`font-semibold px-2 py-0.5 rounded-full ${
                    form.verificationStatus === 'verified'
                      ? 'bg-emerald-100 text-emerald-700'
                      : form.verificationStatus === 'rejected'
                      ? 'bg-red-100 text-red-700'
                      : form.verificationStatus === 'submitted'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {form.verificationStatus === 'incomplete' && 'Incomplete'}
                  {form.verificationStatus === 'submitted' && 'Pending Review'}
                  {form.verificationStatus === 'verified' && '✓ Verified'}
                  {form.verificationStatus === 'rejected' && '✗ Rejected'}
                </span>
              </div>
            )}
          </section>

          {/* ============ MONTHLY COSTS ============ */}
          <section>
            <h3 className="font-bold text-sm text-savanna-900 mb-3 flex items-center gap-2">
              <Receipt size={16} className="text-savanna-600" /> Monthly
              Operating Costs (USD)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(
                [
                  ['staff', 'Staff Salaries'],
                  ['utilities', 'Utilities'],
                  ['maintenance', 'Maintenance'],
                  ['supplies', 'Supplies'],
                  ['marketing', 'Marketing'],
                  ['other', 'Other'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
                    {label}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.monthlyCosts[key]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        monthlyCosts: {
                          ...form.monthlyCosts,
                          [key]: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex gap-2 p-4 sm:p-5 border-t border-savanna-200 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition"
          >
            <Save size={16} /> {property ? 'Save Changes' : 'Register Property'}
          </button>
        </div>
      </div>

      {/* ============ DOCUMENT PREVIEW MODAL ============ */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-3 sm:p-4"
          onClick={(e) => {
            e.stopPropagation();
            setPreviewDoc(null);
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-savanna-200">
              <div className="min-w-0">
                <div className="font-bold text-sm text-savanna-900 truncate">
                  {previewDoc.name}
                </div>
                <div className="text-xs text-slate-500 truncate">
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
                  alt={previewDoc.name}
                  className="max-w-full max-h-full object-contain"
                />
              ) : previewDoc.fileData.startsWith('data:application/pdf') ? (
                <iframe
                  src={previewDoc.fileData}
                  title={previewDoc.name}
                  className="w-full h-[70dvh] rounded-lg"
                />
              ) : (
                <div className="text-center">
                  <FileText size={48} className="mx-auto text-slate-400 mb-2" />
                  <p className="text-sm text-slate-600">
                    Preview not available for this file type
                  </p>
                </div>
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

/* ================================================================== */
/*  HELPER — empty property factory                                    */
/* ================================================================== */

function makeEmptyProperty(): HostProperty {
  return {
    id: uid(),
    hostId: 'host1',
    name: '',
    type: 'lodge',
    placeId: places[0].id,
    description: '',
    pricePerNight: 50,
    rooms: 1,
    maxGuests: 2,
    amenities: [],
    features: [],
    image: '',
    images: [],
    rating: 0,
    reviews: 0,
    status: 'pending',
    createdAt: new Date().toISOString(),
    monthlyCosts: {
      staff: 0,
      utilities: 0,
      maintenance: 0,
      supplies: 0,
      marketing: 0,
      other: 0,
    },
    governmentDocs: [],
    verificationStatus: 'incomplete',
  };
}