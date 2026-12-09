'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  MapPin,
  IndianRupee,
  Tag,
  Calendar,
  Star,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import api from '@/lib/api';

interface ReviewItem {
  _id?: string;
  name: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

interface EquipmentDetail {
  _id: string;
  title: string;
  category: string;
  pricePerDay: number;
  description?: string;
  images?: string[];
  image?: string;
  imageUrl?: string;
  location?: {
    villageOrCity?: string;
    district?: string;
    state?: string;
  };
  owner?: {
    name?: string;
    phone?: string;
  };
  averageRating?: number;
  numReviews?: number;
  reviews?: ReviewItem[];
}

const CATEGORY_IMAGES: Record<string, string> = {
  tractor:
    'https://images.pexels.com/photos/2933243/pexels-photo-2933243.jpeg?auto=compress&cs=tinysrgb&w=1000',
  harvester:
    'https://images.pexels.com/photos/2132250/pexels-photo-2132250.jpeg?auto=compress&cs=tinysrgb&w=1000',
  tiller:
    'https://images.pexels.com/photos/2255801/pexels-photo-2255801.jpeg?auto=compress&cs=tinysrgb&w=1000',
  tillage:
    'https://images.pexels.com/photos/2255801/pexels-photo-2255801.jpeg?auto=compress&cs=tinysrgb&w=1000',
  seeder:
    'https://images.pexels.com/photos/2889440/pexels-photo-2889440.jpeg?auto=compress&cs=tinysrgb&w=1000',
  sprayer:
    'https://images.pexels.com/photos/2131784/pexels-photo-2131784.jpeg?auto=compress&cs=tinysrgb&w=1000',
  trolley:
    'https://images.pexels.com/photos/2165688/pexels-photo-2165688.jpeg?auto=compress&cs=tinysrgb&w=1000',
  thresher:
    'https://images.pexels.com/photos/2518861/pexels-photo-2518861.jpeg?auto=compress&cs=tinysrgb&w=1000',
  irrigation:
    'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1000&q=80',
  rotavator:
    'https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg?auto=compress&cs=tinysrgb&w=1000',
  other:
    'https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c18?auto=format&fit=crop&w=1000&q=80',
};

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c18?auto=format&fit=crop&w=1000&q=80';

function getCategoryFallback(category?: string): string {
  if (!category) return DEFAULT_IMAGE;
  return CATEGORY_IMAGES[category.trim().toLowerCase()] || DEFAULT_IMAGE;
}

function getBestImage(eq: EquipmentDetail | null): string {
  if (!eq) return DEFAULT_IMAGE;
  const fromArray =
    Array.isArray(eq.images) && eq.images.length > 0 ? eq.images[0] : '';
  const raw = (fromArray || eq.image || eq.imageUrl || '').trim();
  if (raw.startsWith('https://') || raw.startsWith('http://') || raw.startsWith('/')) {
    return raw;
  }
  return getCategoryFallback(eq.category);
}

export default function EquipmentDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const [equipment, setEquipment] = useState<EquipmentDetail | null>(null);
  const [imgSrc, setImgSrc] = useState<string>(DEFAULT_IMAGE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking form state
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMsg, setBookingMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Farmer feedback state
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewMsg, setReviewMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetchDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        const { data } = await api.get(`/equipment/${id}`);
        const item: EquipmentDetail = data?.equipment || data?.data || data;
        setEquipment(item);
        setImgSrc(getBestImage(item));
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Equipment details load nahi ho payi.');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleImgError = () => {
    const catFallback = getCategoryFallback(equipment?.category);
    if (imgSrc !== catFallback) {
      setImgSrc(catFallback);
    } else if (imgSrc !== DEFAULT_IMAGE) {
      setImgSrc(DEFAULT_IMAGE);
    }
  };

  const calculateDays = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  const days = calculateDays();
  const totalAmount = days * (equipment?.pricePerDay || 0);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingMsg(null);

    if (!startDate || !endDate) {
      setBookingMsg({ type: 'error', text: 'Please select both start and end dates.' });
      return;
    }

    try {
      setBookingLoading(true);
      await api.post('/bookings', {
        equipmentId: equipment?._id,
        equipment: equipment?._id,
        startDate,
        endDate,
        totalDays: days,
        totalPrice: totalAmount,
      });
      setBookingMsg({
        type: 'success',
        text: 'Booking created! Redirecting to Dashboard...',
      });
      setTimeout(() => router.push('/dashboard'), 900);
    } catch (err: any) {
      setBookingMsg({
        type: 'error',
        text: err?.response?.data?.message || 'Booking failed. Please login first.',
      });
    } finally {
      setBookingLoading(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipment?._id || !comment.trim()) return;

    setReviewMsg(null);
    try {
      setSubmittingReview(true);
      const { data } = await api.post(`/equipment/${equipment._id}/reviews`, {
        rating,
        comment: comment.trim(),
      });
      setEquipment((prev) =>
        prev
          ? {
              ...prev,
              reviews: data.reviews,
              averageRating: data.averageRating,
              numReviews: data.numReviews,
            }
          : prev
      );
      setComment('');
      setReviewMsg({
        type: 'success',
        text: data?.message || 'Aapka feedback save ho gaya hai!',
      });
    } catch (err: any) {
      setReviewMsg({
        type: 'error',
        text:
          err?.response?.data?.message ||
          'Feedback submit nahi ho paya. Kripya pehle login karein.',
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="h-96 rounded-2xl bg-gray-900 border border-gray-800 animate-pulse" />
      </div>
    );
  }

  if (error || !equipment) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-red-400 text-lg">{error || 'Machine not found'}</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-900 border border-gray-800 text-white text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Marketplace</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Equipment</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Machine Details */}
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="relative h-72 sm:h-88 w-full bg-gray-800">
            <img
              src={imgSrc}
              alt={equipment.title}
              onError={handleImgError}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 bg-gray-950/85 text-green-400 text-xs font-semibold px-3 py-1 rounded-full border border-green-500/30">
              <Tag className="w-3.5 h-3.5" />
              {equipment.category}
            </span>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                {equipment.title}
              </h1>

              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-400 bg-amber-950/60 border border-amber-700/50 px-3 py-1 rounded-full">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {equipment.numReviews && equipment.numReviews > 0
                  ? `${equipment.averageRating} (${equipment.numReviews} reviews)`
                  : 'New Listing'}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-400">
              <MapPin className="w-4 h-4 text-green-400" />
              <span>
                {[
                  equipment.location?.villageOrCity,
                  equipment.location?.district,
                  equipment.location?.state,
                ]
                  .filter(Boolean)
                  .join(', ') || 'Agra, Uttar Pradesh'}
              </span>
            </div>

            <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
              {equipment.description ||
                'Well-maintained agricultural machinery available for daily farm rental.'}
            </p>

            {equipment.owner?.name && (
              <div className="pt-4 border-t border-gray-800 flex items-center justify-between text-xs text-gray-400">
                <span>
                  Owner: <strong className="text-white">{equipment.owner.name}</strong>
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  Escrow & IoT Protected
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Rental Booking Box */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 h-fit space-y-5">
          <div className="flex items-baseline justify-between border-b border-gray-800 pb-4">
            <span className="text-xs text-gray-400 uppercase font-semibold">
              Daily Rental Rate
            </span>
            <div className="flex items-center text-2xl font-extrabold text-green-400">
              <IndianRupee className="w-5 h-5" />
              <span>{equipment.pricePerDay}</span>
              <span className="text-xs text-gray-400 font-normal ml-1">/day</span>
            </div>
          </div>

          {bookingMsg && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                bookingMsg.type === 'success'
                  ? 'bg-green-950/60 border-green-700 text-green-300'
                  : 'bg-red-950/60 border-red-800 text-red-300'
              }`}
            >
              {bookingMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{bookingMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleBooking} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">
                Start Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-gray-950 border border-gray-800 focus:border-green-500 text-sm text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">
                End Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-gray-950 border border-gray-800 focus:border-green-500 text-sm text-white focus:outline-none"
                />
              </div>
            </div>

            {days > 0 && (
              <div className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 flex items-center justify-between text-sm">
                <span className="text-gray-400">
                  Total ({days} {days === 1 ? 'day' : 'days'})
                </span>
                <span className="text-lg font-extrabold text-green-400">
                  ₹{totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={bookingLoading}
              className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white text-sm font-bold transition cursor-pointer"
            >
              {bookingLoading ? 'Booking...' : 'Book Equipment'}
            </button>
          </form>
        </div>
      </div>

      {/* Farmer Feedback & Reviews Section */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white">
              Farmer Feedback & Reviews
            </h2>
            <p className="text-xs text-gray-400">
              Machine use karne ke baad apna anubhav share karein taaki baaki kisano ko madad mile
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-amber-950/50 border border-amber-700/50 px-3 py-1.5 rounded-xl">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="text-sm font-bold text-amber-300">
              {equipment.numReviews && equipment.numReviews > 0
                ? `${equipment.averageRating} / 5 (${equipment.numReviews} reviews)`
                : 'No ratings yet'}
            </span>
          </div>
        </div>

        {reviewMsg && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
              reviewMsg.type === 'success'
                ? 'bg-green-950/60 border-green-700 text-green-300'
                : 'bg-red-950/60 border-red-800 text-red-300'
            }`}
          >
            {reviewMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{reviewMsg.text}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmitReview}
          className="space-y-3 bg-gray-950/70 p-4 rounded-xl border border-gray-800"
        >
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-400">Your Rating:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="cursor-pointer transition transform hover:scale-110"
              >
                <Star
                  className={`w-5 h-5 ${
                    star <= rating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-gray-600'
                  }`}
                />
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Machine ki condition, performance, aur owner ka behaviour kaisa raha?"
            className="w-full px-3.5 py-2.5 rounded-xl bg-gray-900 border border-gray-800 focus:border-green-500 text-sm text-white placeholder-gray-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={submittingReview}
            className="px-4 py-2 rounded-xl bg-green-600 hover:bg-green-500 disabled:opacity-50 text-xs font-semibold text-white transition cursor-pointer"
          >
            {submittingReview ? 'Submitting...' : 'Submit Farmer Feedback'}
          </button>
        </form>

        <div className="space-y-3">
          {Array.isArray(equipment.reviews) && equipment.reviews.length > 0 ? (
            equipment.reviews.map((rev, idx) => (
              <div
                key={rev._id || idx}
                className="p-4 rounded-xl bg-gray-950/60 border border-gray-800 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">
                    {rev.name || 'Farmer'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {rev.rating}/5
                  </span>
                </div>
                <p className="text-sm text-gray-300">{rev.comment}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">
              Abhi tak koi feedback nahi hai. Pehla feedback aap dein!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}