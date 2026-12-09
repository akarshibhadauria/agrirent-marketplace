'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Sparkles, X } from 'lucide-react';
import api from '@/lib/api';
import { Equipment } from '@/types';
import EquipmentCard from '@/components/EquipmentCard';

const CATEGORIES = [
  'All',
  'Tractor',
  'Harvester',
  'Tiller',
  'Seeder',
  'Sprayer',
  'Trolley',
  'Thresher',
  'Other',
];

export default function HomePage() {
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEquipments = async () => {
      try {
        setLoading(true);
        setError(null);

        const params: Record<string, string> = {};
        if (selectedCategory && selectedCategory !== 'All') {
          params.category = selectedCategory;
        }
        if (searchTerm.trim()) {
          params.search = searchTerm.trim();
        }

        const { data } = await api.get<Equipment[]>('/equipment', {
          params,
        });
        setEquipments(data);
      } catch (err) {
        console.error('Failed to fetch equipments:', err);
        setError(
          'Backend se connect nahi ho pa raha. Check karein ki port 5000 par server chal raha hai.'
        );
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(() => {
      fetchEquipments();
    }, 250);

    return () => clearTimeout(debounceTimer);
  }, [selectedCategory, searchTerm]);

  const handleDeleteEquipment = async (id: string) => {
    try {
      setDeletingId(id);
      await api.delete(`/equipment/${id}`);
      setEquipments((prev) => prev.filter((item) => item._id !== id));
    } catch (err: any) {
      console.error('Failed to delete equipment:', err);
      alert(
        err?.response?.data?.message ||
          'Machine delete nahi ho payi. Check karein ki aap owner/admin account se logged in hain.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
      {/* Hero Banner with AI CTA */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-emerald-950/60 border border-gray-800 rounded-2xl p-6 sm:p-8 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Rural Equipment Marketplace
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2">
            Rent Modern Farm Machinery Near You
          </h1>
          <p className="text-gray-400 max-w-2xl text-sm sm:text-base">
            Tractors, harvesters, rotavators, and sprayers available on daily rent across Agra & nearby villages.
          </p>
        </div>

        <Link
          href="/ai-advisor"
          className="shrink-0 flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-5 py-3 rounded-xl shadow-lg shadow-emerald-900/30 transition"
        >
          <Sparkles className="w-5 h-5" />
          <span>Ask AI Machinery Advisor</span>
        </Link>
      </div>

      {/* Search & Category Filter */}
      <div className="mb-8">
        <div className="relative max-w-md mb-5">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search machine, village, or district..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 bg-gray-900 border border-gray-800 focus:border-green-500 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition ${
                selectedCategory === category
                  ? 'bg-green-600 text-white shadow-md shadow-green-900/40'
                  : 'bg-gray-900 text-gray-300 border border-gray-800 hover:border-green-500/50'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Equipment Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-80 bg-gray-900/70 rounded-xl animate-pulse border border-gray-800"
            />
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-950/40 border border-red-800 text-red-300 p-6 rounded-xl text-center">
          {error}
        </div>
      ) : equipments.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 p-12 rounded-xl text-center">
          <p className="text-gray-400 text-lg">
            No equipment found matching your criteria.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {equipments.map((item) => (
            <EquipmentCard
              key={item._id}
              item={item}
              onDelete={handleDeleteEquipment}
              deletingId={deletingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}