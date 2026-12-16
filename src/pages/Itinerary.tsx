/* ================================================================== */
/*  ITINERARY PAGE — build, save, complete & rate trips                */
/* ================================================================== */

import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import {
  Route, Plus, Trash2, Share2, MapPin, Save, CheckCircle, Star,
  X, Download, Camera, ThumbsUp, Calendar, DollarSign, Info,
  ChevronDown, ChevronUp, Eye, Sparkles, PartyPopper,
} from 'lucide-react';
import { places } from '../data/demoData';
import { useApp } from '../context/AppContext';
import { useActivity } from '../context/ActivityContext';
import { useNotifications } from '../context/NotificationContext';
import { uid, formatMoney } from '../lib/utils';
import { fileToDataUrl, formatBytes, MAX_IMAGE_MB, validateFileSize } from '../lib/fileUpload';
import type { Itinerary, ItineraryItem } from '../types';
import Container from '../components/Container';

/* ================================================================== */
/*  MAIN PAGE                                                          */
/* ================================================================== */

export default function ItineraryPage() {
  const [params] = useSearchParams();
  const {
    itineraries,
    addItinerary,
    updateItinerary,
    deleteItinerary,
    currency,
  } = useApp();
  const { log } = useActivity();
  const { addNotification } = useNotifications();

  const [name, setName] = useState('My Tanzania Trip');
  const [items, setItems] = useState<ItineraryItem[]>(
    params.get('place') ? [{ placeId: params.get('place')!, days: 1 }] : []
  );
  const [selectedPlace, setSelectedPlace] = useState(places[0].id);
  const [shareCopied, setShareCopied] = useState(false);
  const [expandedItinerary, setExpandedItinerary] = useState<string | null>(null);
  const [completingItinerary, setCompletingItinerary] = useState<Itinerary | null>(null);
  const [viewingItinerary, setViewingItinerary] = useState<Itinerary | null>(null);

  /* ---- add / remove / update items ---- */
  const addPlace = () => {
    if (items.find((i) => i.placeId === selectedPlace)) return;
    setItems([...items, { placeId: selectedPlace, days: 1 }]);
  };

  const removePlace = (id: string) =>
    setItems(items.filter((i) => i.placeId !== id));

  const setDays = (id: string, days: number) =>
    setItems(
      items.map((i) =>
        i.placeId === id ? { ...i, days: Math.max(1, days) } : i
      )
    );

  /* ---- save ---- */
  const saveItinerary = () => {
    if (!items.length) return;
    const it: Itinerary = {
      id: uid(),
      name,
      items,
      createdAt: new Date().toISOString(),
    };
    addItinerary(it);

    log('itinerary_created', `Saved trip "${name}"`, {
      description: `${items.length} place${items.length === 1 ? '' : 's'} · ${items.reduce(
        (s, i) => s + i.days,
        0
      )} days`,
      link: '/itinerary',
    });

    addNotification({
      title: 'Trip saved successfully',
      message: `"${name}" is now in your trips.`,
      type: 'trip',
      link: '/itinerary',
    });

    setItems([]);
    setName('My Tanzania Trip');
  };

  /* ---- totals ---- */
  const totalDays = items.reduce((s, i) => s + i.days, 0);
  const totalCost = items.reduce((s, i) => {
    const place = places.find((p) => p.id === i.placeId);
    return s + (place ? place.entryFees.nonResident * 1000 + i.days * 150 : 0);
  }, 0);

  /* ---- share ---- */
  const shareItinerary = () => {
    const text =
      `My Tanzania Trip: ${name}\n` +
      items
        .map((i, idx) => {
          const p = places.find((pl) => pl.id === i.placeId);
          return `Day ${idx + 1}: ${p?.name ?? 'Unknown'} (${
            i.days
          } day${i.days > 1 ? 's' : ''})`;
        })
        .join('\n');
    navigator.clipboard.writeText(text);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  /* ---- day-by-day plan ---- */
  const dayPlan: { day: number; placeName: string; placeId: string }[] = [];
  let day = 1;
  items.forEach((i) => {
    const p = places.find((pl) => pl.id === i.placeId);
    for (let d = 0; d < i.days; d++) {
      dayPlan.push({
        day: day++,
        placeName: p?.name ?? '',
        placeId: i.placeId,
      });
    }
  });

  return (
    <Container className="py-6 sm:py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-savanna-900 flex items-center gap-2">
          <Route className="text-savanna-600" /> Trip Planner
        </h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1">
          Build your day-by-day itinerary, save it, and rate your completed trips
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* ============ BUILDER ============ */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6 min-w-0">
          {/* Name + add place */}
          <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
            <label className="block text-xs sm:text-sm font-semibold text-savanna-900 mb-2">
              Trip Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Tanzania Trip"
              className="w-full px-4 py-2.5 rounded-xl border border-savanna-200 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-savanna-400 mb-3 sm:mb-4"
            />

            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={selectedPlace}
                onChange={(e) => setSelectedPlace(e.target.value)}
                className="flex-1 px-3 py-2.5 rounded-xl border border-savanna-200 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-savanna-400"
              >
                {places.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.region}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addPlace}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-savanna-600 text-white text-sm sm:text-base font-semibold hover:bg-savanna-700 transition shrink-0"
              >
                <Plus size={18} /> Add Place
              </button>
            </div>
          </div>

          {/* Items list */}
          {items.length === 0 ? (
            <div className="text-center py-12 sm:py-16 bg-white rounded-2xl border border-dashed border-savanna-300">
              <Route size={40} className="mx-auto text-savanna-300 mb-3" />
              <p className="text-slate-500 text-sm px-4">
                No places added yet. Add a destination above to start building
                your trip.
              </p>
            </div>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {items.map((item, idx) => {
                const p = places.find((pl) => pl.id === item.placeId);
                if (!p) return null;
                return (
                  <div
                    key={item.placeId}
                    className="bg-white rounded-2xl border border-savanna-200 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover"
                        />
                        <span className="absolute -top-1.5 -left-1.5 w-6 h-6 rounded-full bg-savanna-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                          {idx + 1}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-savanna-900 text-sm sm:text-base line-clamp-1">
                          {p.name}
                        </h4>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin size={12} /> {p.region}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDays(item.placeId, item.days - 1)}
                          className="w-8 h-8 rounded-lg bg-savanna-50 hover:bg-savanna-100 font-bold"
                          aria-label="Fewer days"
                        >
                          −
                        </button>
                        <span className="w-14 text-center text-xs sm:text-sm font-semibold text-savanna-900">
                          {item.days} day{item.days === 1 ? '' : 's'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDays(item.placeId, item.days + 1)}
                          className="w-8 h-8 rounded-lg bg-savanna-50 hover:bg-savanna-100 font-bold"
                          aria-label="More days"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removePlace(item.placeId)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition shrink-0"
                        aria-label={`Remove ${p.name}`}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Day-by-day plan */}
          {items.length > 0 && (
            <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
              <h3 className="font-bold text-savanna-900 mb-3 text-sm sm:text-base flex items-center gap-2">
                <Calendar size={18} className="text-savanna-600" /> Day-by-Day
                Plan ({totalDays} day{totalDays === 1 ? '' : 's'})
              </h3>
              <div className="space-y-1.5 sm:space-y-2 max-h-80 overflow-y-auto">
                {dayPlan.map((d) => (
                  <div
                    key={d.day}
                    className="flex items-center gap-3 text-xs sm:text-sm py-1.5 border-b border-savanna-50 last:border-0"
                  >
                    <span className="w-14 font-bold text-savanna-700 shrink-0">
                      Day {d.day}
                    </span>
                    <span className="text-slate-600 truncate">{d.placeName}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          {items.length > 0 && (
            <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-3">
              <button
                type="button"
                onClick={saveItinerary}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-savanna-600 text-white text-sm sm:text-base font-semibold hover:bg-savanna-700 transition"
              >
                <Save size={18} /> Save Itinerary
              </button>
              <button
                type="button"
                onClick={shareItinerary}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm sm:text-base font-semibold hover:bg-savanna-50 transition"
              >
                {shareCopied ? (
                  <>
                    <CheckCircle size={18} className="text-emerald-600" /> Copied!
                  </>
                ) : (
                  <>
                    <Share2 size={18} /> Share
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* ============ SUMMARY ============ */}
        <div className="space-y-3 sm:space-y-4">
          {/* Trip summary */}
          <div className="bg-gradient-to-br from-savanna-600 to-savanna-800 rounded-2xl p-4 sm:p-5 text-white">
            <h3 className="font-bold text-base sm:text-lg mb-3">
              Trip Summary
            </h3>
            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-savanna-200">Places</span>
                <span className="font-bold">{items.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-savanna-200">Total Days</span>
                <span className="font-bold">{totalDays}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-savanna-200">Est. Entry Fees</span>
                <span className="font-bold">
                  {formatMoney(totalCost, currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Saved itineraries */}
          {itineraries.length > 0 && (
            <div className="bg-white rounded-2xl border border-savanna-200 p-4 sm:p-5">
              <h3 className="font-bold text-savanna-900 mb-3 text-sm sm:text-base flex items-center justify-between">
                <span>Saved Itineraries ({itineraries.length})</span>
              </h3>
              <div className="space-y-2">
                {itineraries.map((it) => {
                  const days = it.items.reduce((s, x) => s + x.days, 0);
                  const expanded = expandedItinerary === it.id;
                  const isCompleted = it.completed === true;

                  return (
                    <div
                      key={it.id}
                      className={`rounded-xl overflow-hidden border ${
                        isCompleted
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-savanna-50 border-savanna-200'
                      }`}
                    >
                      {/* Header row */}
                      <div className="flex items-center justify-between gap-2 p-3">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedItinerary(expanded ? null : it.id)
                          }
                          className="flex-1 text-left min-w-0"
                        >
                          <div className="flex items-center gap-1.5">
                            <div className="font-semibold text-xs sm:text-sm text-savanna-900 truncate">
                              {it.name}
                            </div>
                            {isCompleted && (
                              <CheckCircle
                                size={14}
                                className="text-emerald-600 shrink-0"
                              />
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5 flex-wrap">
                            <span>
                              {it.items.length} place
                              {it.items.length === 1 ? '' : 's'}
                            </span>
                            <span>·</span>
                            <span>
                              {days} day{days === 1 ? '' : 's'}
                            </span>
                            {it.rating && (
                              <>
                                <span>·</span>
                                <span className="flex items-center gap-0.5">
                                  <Star
                                    size={11}
                                    className="fill-amber-500 text-amber-500"
                                  />
                                  {it.rating}/5
                                </span>
                              </>
                            )}
                          </div>
                        </button>

                        {/* Actions */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedItinerary(expanded ? null : it.id)
                            }
                            className="p-1.5 rounded-lg hover:bg-savanna-100 text-savanna-600 transition"
                            aria-label="Toggle details"
                          >
                            {expanded ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Delete itinerary "${it.name}"?`)) {
                                deleteItinerary(it.id);
                                log(
                                  'itinerary_deleted',
                                  `Deleted trip "${it.name}"`
                                );
                              }
                            }}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-100 transition"
                            aria-label="Delete itinerary"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      {/* Expanded content */}
                      {expanded && (
                        <div className="px-3 pb-3 pt-1 border-t border-savanna-200 space-y-3">
                          {/* Items */}
                          <div className="space-y-1.5">
                            {it.items.map((item) => {
                              const p = places.find(
                                (pl) => pl.id === item.placeId
                              );
                              if (!p) return null;
                              return (
                                <div
                                  key={item.placeId}
                                  className="flex items-center gap-2 text-xs"
                                >
                                  <img
                                    src={p.image}
                                    alt={p.name}
                                    className="w-8 h-8 rounded object-cover shrink-0"
                                  />
                                  <span className="text-savanna-800 font-medium truncate flex-1">
                                    {p.name}
                                  </span>
                                  <span className="text-slate-500 shrink-0">
                                    {item.days}d
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Completed info */}
                          {isCompleted && it.review && (
                            <div className="bg-white rounded-lg p-2.5 border border-emerald-200">
                              <div className="flex items-center gap-1 mb-1">
                                {[1, 2, 3, 4, 5].map((n) => (
                                  <Star
                                    key={n}
                                    size={11}
                                    className={
                                      n <= (it.rating ?? 0)
                                        ? 'fill-amber-500 text-amber-500'
                                        : 'text-slate-300'
                                    }
                                  />
                                ))}
                              </div>
                              <p className="text-[11px] text-slate-600 italic">
                                "{it.review}"
                              </p>
                            </div>
                          )}

                          {/* Actions row */}
                          <div className="flex flex-wrap gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setViewingItinerary(it)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-savanna-200 text-savanna-800 text-[11px] sm:text-xs font-semibold hover:bg-savanna-50 transition"
                            >
                              <Eye size={13} /> View details
                            </button>

                            {!isCompleted && (
                              <button
                                type="button"
                                onClick={() => setCompletingItinerary(it)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] sm:text-xs font-semibold hover:bg-emerald-700 transition"
                              >
                                <CheckCircle size={13} /> Complete Trip
                              </button>
                            )}

                            {isCompleted && (
                              <button
                                type="button"
                                onClick={() => setCompletingItinerary(it)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-emerald-700 text-[11px] sm:text-xs font-semibold hover:bg-emerald-50 transition"
                              >
                                <Star size={13} /> Update Rating
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ============ COMPLETE TRIP MODAL ============ */}
      {completingItinerary && (
        <CompleteTripModal
          itinerary={completingItinerary}
          onClose={() => setCompletingItinerary(null)}
          onSave={(updated) => {
            updateItinerary(updated);
            setCompletingItinerary(null);
            log(
              'itinerary_updated',
              `Completed trip "${updated.name}"`,
              {
                description: `Rated ${updated.rating}/5${updated.review ? ` · "${updated.review.slice(0, 40)}${updated.review.length > 40 ? '...' : ''}"` : ''}`,
              }
            );
            addNotification({
              title: 'Trip completed',
              message: `You rated "${updated.name}" ${updated.rating}/5`,
              type: 'review',
              link: '/itinerary',
            });
          }}
        />
      )}

      {/* ============ VIEW ITINERARY MODAL ============ */}
      {viewingItinerary && (
        <ViewItineraryModal
          itinerary={viewingItinerary}
          currency={currency}
          onClose={() => setViewingItinerary(null)}
          onComplete={() => {
            setViewingItinerary(null);
            setCompletingItinerary(viewingItinerary);
          }}
        />
      )}
    </Container>
  );
}

/* ================================================================== */
/*  COMPLETE TRIP MODAL                                                */
/* ================================================================== */

function CompleteTripModal({
  itinerary,
  onClose,
  onSave,
}: {
  itinerary: Itinerary;
  onClose: () => void;
  onSave: (updated: Itinerary) => void;
}) {
  const [rating, setRating] = useState<number>(itinerary.rating ?? 0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [review, setReview] = useState(itinerary.review ?? '');
  const [photo, setPhoto] = useState<string>(itinerary.tripPhoto ?? '');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFileSize(file, MAX_IMAGE_MB);
    if (err) {
      setError(err);
      return;
    }
    setUploading(true);
    try {
      const { dataUrl } = await fileToDataUrl(file);
      setPhoto(dataUrl);
    } catch {
      setError('Failed to read image');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = () => {
    if (rating === 0) {
      setError('Please give a star rating (1-5)');
      return;
    }
    if (!review.trim()) {
      setError('Please write a short review');
      return;
    }
    onSave({
      ...itinerary,
      completed: true,
      completedAt: new Date().toISOString(),
      rating,
      review: review.trim(),
      tripPhoto: photo || undefined,
    });
  };

  const days = itinerary.items.reduce((s, x) => s + x.days, 0);

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/60 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-8 max-h-[calc(100dvh-2rem)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-savanna-200 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <PartyPopper size={18} />
            </div>
            <div>
              <h2 className="font-extrabold text-base sm:text-lg text-savanna-900">
                {itinerary.completed ? 'Update Rating' : 'Complete Trip'}
              </h2>
              <p className="text-xs text-slate-500 truncate">
                {itinerary.name} · {days} day{days === 1 ? '' : 's'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-700 shrink-0"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-xl flex items-center gap-2">
              <Info size={14} className="shrink-0" />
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

          {/* Star rating */}
          <div>
            <label className="block text-xs font-semibold text-savanna-900 mb-2">
              How was your trip? <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onMouseEnter={() => setHoverRating(n)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => {
                    setRating(n);
                    setError('');
                  }}
                  className="p-1 transition hover:scale-110"
                  aria-label={`${n} star${n === 1 ? '' : 's'}`}
                >
                  <Star
                    size={32}
                    className={
                      n <= (hoverRating || rating)
                        ? 'fill-amber-500 text-amber-500'
                        : 'text-slate-300'
                    }
                  />
                </button>
              ))}
              {rating > 0 && (
                <span className="ml-2 text-sm font-semibold text-savanna-900">
                  {rating}/5
                </span>
              )}
            </div>
          </div>

          {/* Review */}
          <div>
            <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
              Your review <span className="text-red-500">*</span>
            </label>
            <textarea
              value={review}
              onChange={(e) => {
                setReview(e.target.value);
                setError('');
              }}
              rows={4}
              placeholder="Share your experience — what did you love? Any tips for future travelers?"
              className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400 ${
                error && !review.trim()
                  ? 'border-red-300'
                  : 'border-savanna-200'
              }`}
            />
            <div className="text-[10px] text-slate-400 text-right mt-1">
              {review.length} chars
            </div>
          </div>

          {/* Photo upload */}
          <div>
            <label className="block text-xs font-semibold text-savanna-900 mb-1.5">
              Add a photo (optional)
            </label>
            {photo ? (
              <div className="relative rounded-xl overflow-hidden border border-savanna-200">
                <img
                  src={photo}
                  alt="Trip"
                  className="w-full h-40 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPhoto('')}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 text-red-600 hover:bg-white shadow-sm"
                  aria-label="Remove photo"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-savanna-300 rounded-xl cursor-pointer hover:border-savanna-500 hover:bg-savanna-50 transition">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  disabled={uploading}
                  className="hidden"
                />
                <Camera size={28} className="text-savanna-400 mb-2" />
                <span className="text-xs font-semibold text-savanna-800">
                  {uploading ? 'Uploading...' : 'Click to upload'}
                </span>
                <span className="text-[10px] text-slate-500 mt-0.5">
                  Max {MAX_IMAGE_MB}MB
                </span>
              </label>
            )}
          </div>

          {/* Info note */}
          <div className="bg-savanna-50 rounded-xl p-3 text-xs text-slate-600 flex items-start gap-2">
            <Info size={14} className="text-savanna-600 shrink-0 mt-0.5" />
            <div>
              Your rating and review will be visible on your trip history. You
              can update it anytime.
            </div>
          </div>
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
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
          >
            <CheckCircle size={16} />
            {itinerary.completed ? 'Update' : 'Save Rating'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  VIEW ITINERARY MODAL                                               */
/* ================================================================== */

function ViewItineraryModal({
  itinerary,
  currency,
  onClose,
  onComplete,
}: {
  itinerary: Itinerary;
  currency: string;
  onClose: () => void;
  onComplete: () => void;
}) {
  const totalDays = itinerary.items.reduce((s, x) => s + x.days, 0);

  const dayPlan: { day: number; placeName: string; placeId: string }[] = [];
  let day = 1;
  itinerary.items.forEach((i) => {
    const p = places.find((pl) => pl.id === i.placeId);
    for (let d = 0; d < i.days; d++) {
      dayPlan.push({
        day: day++,
        placeName: p?.name ?? '',
        placeId: i.placeId,
      });
    }
  });

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/60 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8 max-h-[calc(100dvh-2rem)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-savanna-200 shrink-0">
          <div className="min-w-0">
            <h2 className="font-extrabold text-base sm:text-lg text-savanna-900 truncate">
              {itinerary.name}
            </h2>
            <p className="text-xs text-slate-500">
              {itinerary.items.length} place
              {itinerary.items.length === 1 ? '' : 's'} · {totalDays} day
              {totalDays === 1 ? '' : 's'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-savanna-50 text-savanna-700 shrink-0"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Places */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
              Places
            </h3>
            <div className="space-y-2">
              {itinerary.items.map((item, idx) => {
                const p = places.find((pl) => pl.id === item.placeId);
                if (!p) return null;
                return (
                  <div
                    key={item.placeId}
                    className="flex items-center gap-3 p-3 rounded-xl bg-savanna-50"
                  >
                    <span className="w-6 h-6 rounded-full bg-savanna-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm text-savanna-900 truncate">
                        {p.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {p.region} · {item.days} day
                        {item.days === 1 ? '' : 's'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Day-by-day */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
              Day-by-day plan
            </h3>
            <div className="bg-white border border-savanna-200 rounded-xl p-3 space-y-1.5 max-h-64 overflow-y-auto">
              {dayPlan.map((d) => (
                <div
                  key={d.day}
                  className="flex items-center gap-3 text-sm py-1 border-b border-savanna-50 last:border-0"
                >
                  <span className="w-14 font-bold text-savanna-700 shrink-0">
                    Day {d.day}
                  </span>
                  <span className="text-slate-600 truncate">{d.placeName}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Completion / rating */}
          {itinerary.completed && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle size={16} className="text-emerald-600" />
                <span className="text-sm font-bold text-emerald-900">
                  Trip Completed
                </span>
                {itinerary.completedAt && (
                  <span className="text-[11px] text-emerald-700 ml-auto">
                    {new Date(itinerary.completedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
              {itinerary.rating && (
                <div className="flex items-center gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={16}
                      className={
                        n <= itinerary.rating!
                          ? 'fill-amber-500 text-amber-500'
                          : 'text-slate-300'
                      }
                    />
                  ))}
                  <span className="ml-1 text-sm font-bold text-emerald-900">
                    {itinerary.rating}/5
                  </span>
                </div>
              )}
              {itinerary.review && (
                <p className="text-sm text-emerald-800 italic">
                  "{itinerary.review}"
                </p>
              )}
              {itinerary.tripPhoto && (
                <img
                  src={itinerary.tripPhoto}
                  alt="Trip"
                  className="mt-3 rounded-lg w-full max-h-48 object-cover"
                />
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-2 p-4 sm:p-5 border-t border-savanna-200 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-savanna-200 text-savanna-800 text-sm font-semibold hover:bg-savanna-50 transition"
          >
            Close
          </button>
          {!itinerary.completed && (
            <button
              type="button"
              onClick={onComplete}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
            >
              <CheckCircle size={16} /> Complete Trip
            </button>
          )}
          {itinerary.completed && (
            <button
              type="button"
              onClick={onComplete}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
            >
              <Star size={16} /> Update Rating
            </button>
          )}
        </div>
      </div>
    </div>
  );
}