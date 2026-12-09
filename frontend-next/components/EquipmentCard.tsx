'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, IndianRupee, Tag, Trash2, Star } from 'lucide-react';
import { Equipment } from '@/types';

interface EquipmentCardProps {
  item: Equipment & {
    image?: string;
    imageUrl?: string;
    averageRating?: number;
    numReviews?: number;
  };
  onDelete?: (id: string) => void;
  deletingId?: string | null;
}

const CATEGORY_IMAGES: Record<string, string> = {
  tractor:
    'https://images.pexels.com/photos/2933243/pexels-photo-2933243.jpeg?auto=compress&cs=tinysrgb&w=1000',
  harvester:
    'https://images.pexels.com/photos/2132250/pexels-photo-2132250.jpeg?auto=compress&cs=tinysrgb&w=1000',
  tiller:
    'https://images.pexels.com/photos/2255801/pexels-photo-2255801.jpeg?auto=compress&cs=tinysrgb&w=1000',
  seeder:
    'https://images.pexels.com/photos/2889440/pexels-photo-2889440.jpeg?auto=compress&cs=tinysrgb&w=1000',
  sprayer:
    'https://images.pexels.com/photos/2131784/pexels-photo-2131784.jpeg?auto=compress&cs=tinysrgb&w=1000',
  trolley:
    'https://images.pexels.com/photos/2165688/pexels-photo-2165688.jpeg?auto=compress&cs=tinysrgb&w=1000',
  thresher:
    'https://images.pexels.com/photos/2518861/pexels-photo-2518861.jpeg?auto=compress&cs=tinysrgb&w=1000',
  rotavator:
    'https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg?auto=compress&cs=tinysrgb&w=1000',
  other:
    'https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c18?auto=format&fit=crop&w=1000&q=80',
};

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c18?auto=format&fit=crop&w=1000&q=80';

function getCategoryFallback(category?: string): string {
  if (!category) return DEFAULT_IMAGE;
  const key = category.trim().toLowerCase();
  return CATEGORY_IMAGES[key] || DEFAULT_IMAGE;
}

function isValidImageUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
}

function getPrimaryImage(item: EquipmentCardProps['item']): string {
  const fromArray =
    Array.isArray(item.images) && item.images.length > 0 ? item.images[0] : '';
  const rawUrl = (fromArray || item.image || item.imageUrl || '').trim();

  if (isValidImageUrl(rawUrl)) {
    return rawUrl;
  }
  return getCategoryFallback(item.category);
}

export default function EquipmentCard({
  item,
  onDelete,
  deletingId,
}: EquipmentCardProps) {
  const [imgSrc, setImgSrc] = useState<string>(() => getPrimaryImage(item));
  const isDeleting = deletingId === item._id;

  useEffect(() => {
    setImgSrc(getPrimaryImage(item));
  }, [item]);

  const handleImgError = () => {
    const categoryImg = getCategoryFallback(item.category);
    if (imgSrc !== categoryImg) {
      setImgSrc(categoryImg);
    } else if (imgSrc !== DEFAULT_IMAGE) {
      setImgSrc(DEFAULT_IMAGE);
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 hover:border-green-500/50 rounded-xl overflow-hidden flex flex-col justify-between transition duration-200 shadow-lg">
      <div>
        <div className="relative h-48 w-full bg-gray-800 overflow-hidden">
          <img
            src={imgSrc}
            alt={item.title}
            onError={handleImgError}
            className="w-full h-full object-cover hover:scale-105 transition duration-300"
          />
          <span className="absolute top-3 left-3 flex items-center gap-1 bg-gray-950/85 text-green-400 text-xs font-semibold px-2.5 py-1 rounded-full border border-green-500/30">
            <Tag className="w-3 h-3" />
            {item.category}
          </span>
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-lg font-bold text-white line-clamp-1">
              {item.title}
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-950/60 border border-amber-700/50 px-2 py-0.5 rounded-full shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {item.numReviews && item.numReviews > 0
                ? `${item.averageRating} (${item.numReviews})`
                : 'New'}
            </span>
          </div>

          <p className="text-gray-400 text-sm line-clamp-2 mb-3">
            {item.description}
          </p>

          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <MapPin className="w-3.5 h-3.5 text-green-400 shrink-0" />
            <span className="truncate">
              {item.location?.villageOrCity}, {item.location?.district}
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 py-3 bg-gray-950/60 border-t border-gray-800 flex items-center justify-between gap-2">
        <div className="flex items-center text-green-400 font-bold text-base sm:text-lg shrink-0">
          <IndianRupee className="w-4 h-4" />
          <span>{item.pricePerDay}</span>
          <span className="text-xs text-gray-400 font-normal ml-1">/day</span>
        </div>

        <div className="flex items-center gap-1.5">
          {onDelete && (
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => onDelete(item._id)}
              title="Delete machine"
              className="inline-flex items-center gap-1 text-xs font-semibold bg-red-950/70 hover:bg-red-800/80 border border-red-800/70 text-red-300 px-2.5 py-2 rounded-lg transition cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isDeleting ? '...' : 'Delete'}</span>
            </button>
          )}

          <Link
            href={`/equipment/${item._id}`}
            className="text-xs font-semibold bg-green-600 hover:bg-green-500 text-white px-3 py-2 rounded-lg transition whitespace-nowrap"
          >
            View & Rent
          </Link>
        </div>
      </div>
    </div>
  );
}