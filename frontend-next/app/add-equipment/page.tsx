'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PlusCircle, AlertCircle } from 'lucide-react';
import api from '@/lib/api';

const CATEGORIES = [
  'Tractor',
  'Harvester',
  'Tiller',
  'Seeder',
  'Sprayer',
  'Trolley',
  'Thresher',
  'Other',
];

export default function AddEquipmentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Tractor',
    description: '',
    pricePerDay: '',
    imageUrl: '',
    villageOrCity: '',
    district: '',
    pincode: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        title: formData.title,
        category: formData.category,
        description: formData.description,
        pricePerDay: Number(formData.pricePerDay),
        images: formData.imageUrl.trim() ? [formData.imageUrl.trim()] : [],
        location: {
          villageOrCity: formData.villageOrCity,
          district: formData.district,
          pincode: formData.pincode,
        },
      };

      await api.post('/equipment', payload);
      router.push('/');
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Failed to list equipment. Make sure you are logged in.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-green-600/20 border border-green-500/30 rounded-xl">
            <PlusCircle className="w-6 h-6 text-green-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">List Your Farm Equipment</h1>
            <p className="text-xs text-gray-400">
              Earn daily rental income from nearby farmers
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-950/50 border border-red-800 text-red-300 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">
              Machine Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Mahindra 575 DI XP Plus Tractor"
              className="w-full px-4 py-2.5 bg-gray-950 border border-gray-800 focus:border-green-500 rounded-xl text-sm text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-950 border border-gray-800 focus:border-green-500 rounded-xl text-sm text-white focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Rent Per Day (₹) *
              </label>
              <input
                type="number"
                required
                min={50}
                value={formData.pricePerDay}
                onChange={(e) =>
                  setFormData({ ...formData, pricePerDay: e.target.value })
                }
                placeholder="1500"
                className="w-full px-4 py-2.5 bg-gray-950 border border-gray-800 focus:border-green-500 rounded-xl text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">
              Description & Specs *
            </label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="47 HP tractor, well-maintained, suitable for rotavator, ploughing, and trolley work..."
              className="w-full px-4 py-2.5 bg-gray-950 border border-gray-800 focus:border-green-500 rounded-xl text-sm text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">
              Image URL (Optional)
            </label>
            <input
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              placeholder="https://example.com/tractor.jpg"
              className="w-full px-4 py-2.5 bg-gray-950 border border-gray-800 focus:border-green-500 rounded-xl text-sm text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Village / City *
              </label>
              <input
                type="text"
                required
                value={formData.villageOrCity}
                onChange={(e) =>
                  setFormData({ ...formData, villageOrCity: e.target.value })
                }
                placeholder="Fatehabad"
                className="w-full px-4 py-2.5 bg-gray-950 border border-gray-800 focus:border-green-500 rounded-xl text-sm text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                District *
              </label>
              <input
                type="text"
                required
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                placeholder="Agra"
                className="w-full px-4 py-2.5 bg-gray-950 border border-gray-800 focus:border-green-500 rounded-xl text-sm text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Pincode *
              </label>
              <input
                type="text"
                required
                value={formData.pincode}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                placeholder="283111"
                className="w-full px-4 py-2.5 bg-gray-950 border border-gray-800 focus:border-green-500 rounded-xl text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-semibold rounded-xl transition cursor-pointer mt-2"
          >
            {loading ? 'Publishing Machine...' : 'Publish Equipment'}
          </button>
        </form>
      </div>
    </div>
  );
}