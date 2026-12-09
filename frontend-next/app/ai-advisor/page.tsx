'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Send,
  MapPin,
  ArrowRight,
  Tractor,
  IndianRupee,
  Bot,
} from 'lucide-react';
import api from '@/lib/api';
import { Equipment } from '@/types';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1592982537447-6f2a6a0c7c18?auto=format&fit=crop&w=800&q=80';

const SAMPLE_PROMPTS = [
  'Mujhe 5 acre gehu ki katai ke liye harvester chahiye, budget ₹4500/day ke aas-paas',
  'Mitti taiyar karne aur rotavator chalane ke liye tractor aur tiller chahiye',
  'Sarson aur chane ki madai ke liye thresher chahiye',
  'Chhote khet ke liye budget mein spraying ya sowing machine suggest karo',
];

interface ScoredEquipment {
  item: Equipment;
  score: number;
  reason: string;
}

export default function AIAdvisorPage() {
  const [prompt, setPrompt] = useState('');
  const [allEquipment, setAllEquipment] = useState<Equipment[]>([]);
  const [recommendations, setRecommendations] = useState<ScoredEquipment[]>([]);
  const [aiAdvice, setAiAdvice] = useState<string>(
    'Apni fasal, zameen ka area, aur kaam ki zaroorat likhein — main aapke database ki sabse suitable machines aur rental tips suggest karunga.'
  );
  const [loadingData, setLoadingData] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    const fetchEquipment = async () => {
      try {
        setLoadingData(true);
        const { data } = await api.get('/equipment');
        const list = Array.isArray(data)
          ? data
          : data.equipment || data.data || [];
        setAllEquipment(list);
      } catch {
        setAllEquipment([]);
      } finally {
        setLoadingData(false);
      }
    };

    fetchEquipment();
  }, []);

  const scoreEquipment = (
    queryText: string,
    items: Equipment[]
  ): { matches: ScoredEquipment[]; advice: string } => {
    const q = queryText.toLowerCase();

    const keywordMap: { keywords: string[]; categories: string[]; tip: string }[] = [
      {
        keywords: ['harvest', 'katai', 'fasal katna', 'wheat', 'gehu', 'paddy', 'dhan', 'combine'],
        categories: ['harvester', 'reaper'],
        tip: 'Katai ke waqt combine harvester time aur labour dono bachata hai; booking pehle se confirm rakhein.',
      },
      {
        keywords: ['tractor', 'plough', 'jutai', 'trolley', 'dhulai', 'pull', 'rotavator', 'hp'],
        categories: ['tractor'],
        tip: 'Bhari kaam ya rotavator ke liye 45+ HP tractor aur power steering zyada comfortable rehta hai.',
      },
      {
        keywords: ['tiller', 'rotavator', 'mitti', 'soil', 'seedbed', 'cultivator'],
        categories: ['tiller', 'rotavator', 'cultivator'],
        tip: 'Beej bone se pehle mitti ko barik aur bhurbhuri banane ke liye rotavator/tiller best rehta hai.',
      },
      {
        keywords: ['thresh', 'madai', 'dana', 'grain', 'mustard', 'sarson', 'gram', 'chana'],
        categories: ['thresher'],
        tip: 'Thresher chalate waqt crop moisture sahi ho toh daane kam tut-te hain aur safai achhi hoti hai.',
      },
      {
        keywords: ['seed', 'boni', 'sow', 'drill', 'planter', 'beej'],
        categories: ['seeder', 'planter', 'seed drill'],
        tip: 'Seed drill se beej sahi gehrai aur barabar doori par girte hain, jisse germination behtar hota hai.',
      },
      {
        keywords: ['spray', 'chhidkav', 'pesticide', 'dawai', 'fertilizer', 'khad'],
        categories: ['sprayer'],
        tip: 'Subah ya shaam ke waqt spraying karne se dawai udti nahi aur fasal par achha asar karti hai.',
      },
    ];

    const budgetMatch = q.match(/(?:₹|rs\.?|inr|budget|under|below|upto)?\s*(\d{3,6})/);
    const maxBudget = budgetMatch ? Number(budgetMatch[1]) : null;

    const matchedCategories = new Set<string>();
    const tips: string[] = [];

    for (const group of keywordMap) {
      if (group.keywords.some((kw) => q.includes(kw))) {
        group.categories.forEach((c) => matchedCategories.add(c));
        tips.push(group.tip);
      }
    }

    const scored: ScoredEquipment[] = items
      .map((item) => {
        let score = 10;
        const reasons: string[] = [];
        const catLower = (item.category || '').toLowerCase();
        const titleLower = (item.title || '').toLowerCase();
        const descLower = (item.description || '').toLowerCase();
        const price = Number(item.pricePerDay || 0);

        if (matchedCategories.size > 0) {
          if (
            Array.from(matchedCategories).some(
              (mc) => catLower.includes(mc) || titleLower.includes(mc)
            )
          ) {
            score += 50;
            reasons.push(`Matches "${item.category}" requirement`);
          }
        }

        const words = q
          .split(/[^a-zA-Z0-9\u0900-\u097F]+/)
          .filter((w) => w.length >= 3);
        const hitWords = words.filter(
          (w) =>
            titleLower.includes(w) ||
            descLower.includes(w) ||
            catLower.includes(w)
        );
        if (hitWords.length > 0) {
          score += hitWords.length * 12;
          reasons.push(`Relevant specs for "${hitWords.slice(0, 2).join(', ')}"`);
        }

        if (maxBudget && price > 0) {
          if (price <= maxBudget) {
            score += 25;
            reasons.push(`Within ₹${maxBudget.toLocaleString('en-IN')}/day budget`);
          } else {
            score -= 15;
            reasons.push(`Above ₹${maxBudget.toLocaleString('en-IN')}/day budget`);
          }
        }

        if (reasons.length === 0) {
          reasons.push('Available equipment in your active marketplace');
        }

        return {
          item,
          score,
          reason: reasons.join(' • '),
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    const finalAdvice =
      tips.length > 0
        ? tips[0]
        : maxBudget
        ? `Aapke ₹${maxBudget.toLocaleString('en-IN')}/day budget ke hisaab se sabse relevant aur available machines neeche list ki gayi hain.`
        : 'Aapki zaroorat ke mutabik sabse dhang ki machines aur unke daily rental rates neeche dikhaye gaye hain.';

    return { matches: scored, advice: finalAdvice };
  };

  const handleAnalyze = async (customPrompt?: string) => {
    const queryToUse = (customPrompt ?? prompt).trim();
    if (!queryToUse) return;

    if (customPrompt) setPrompt(customPrompt);
    setAnalyzing(true);

    try {
      // Next.js GenAI Route (/api/ai/recommend) ko call karo
      try {
        const res = await fetch('/api/ai/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: queryToUse,
            equipment: allEquipment,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data?.advice) setAiAdvice(data.advice);
          if (Array.isArray(data?.recommendations)) {
            setRecommendations(data.recommendations);
            setAnalyzing(false);
            return;
          }
        }
      } catch {
        // Fallback to local matcher agar API key missing ho
      }

      const result = scoreEquipment(queryToUse, allEquipment);
      setAiAdvice(result.advice);
      setRecommendations(result.matches);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2.5 bg-green-600/20 border border-green-500/30 rounded-xl">
            <Sparkles className="w-6 h-6 text-green-400" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              AI Machinery Advisor
            </h1>
            <p className="text-xs sm:text-sm text-gray-400">
              Describe your crop, field work, or budget to get smart machine recommendations
            </p>
          </div>
        </div>

        {/* Sample Prompt Chips */}
        <div className="flex flex-wrap gap-2 my-5">
          {SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => handleAnalyze(sample)}
              className="text-left text-xs px-3 py-1.5 rounded-full bg-gray-950 hover:bg-gray-800 text-gray-300 border border-gray-800 hover:border-green-500/50 transition cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>

        {/* Input Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAnalyze();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Mujhe 4 acre zameen ke liye tractor aur rotavator chahiye under ₹2000/day..."
            className="flex-1 px-4 py-3 bg-gray-950 border border-gray-800 focus:border-green-500 rounded-xl text-sm text-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={analyzing || loadingData}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-semibold rounded-xl transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{analyzing ? 'Analyzing...' : 'Get Advice'}</span>
          </button>
        </form>
      </div>

      {/* AI Advice Banner */}
      <div className="bg-green-950/30 border border-green-800/60 rounded-2xl p-5 flex items-start gap-3.5">
        <div className="p-2 bg-green-600/20 rounded-xl shrink-0 mt-0.5">
          <Bot className="w-5 h-5 text-green-400" />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-green-300">Advisor Recommendation</h2>
          <p className="text-sm text-gray-200 leading-relaxed">{aiAdvice}</p>
        </div>
      </div>

      {/* Recommended Machines Grid */}
      {recommendations.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white">
            Recommended Machines ({recommendations.length})
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {recommendations.map(({ item, reason }) => {
              const imgSrc =
                item.images && item.images.length > 0 && item.images[0]
                  ? item.images[0]
                  : FALLBACK_IMAGE;

              const loc =
                typeof item.location === 'string'
                  ? item.location
                  : [item.location?.villageOrCity, item.location?.district]
                      .filter(Boolean)
                      .join(', ') || 'Agra Region';

              return (
                <div
                  key={item._id}
                  className="bg-gray-900 border border-gray-800 hover:border-green-500/40 rounded-2xl overflow-hidden flex flex-col justify-between transition"
                >
                  <div>
                    <img
                      src={imgSrc}
                      alt={item.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-green-950 text-green-400 border border-green-800/50">
                          <Tractor className="w-3 h-3" />
                          {item.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                          <MapPin className="w-3.5 h-3.5 text-green-400" />
                          {loc}
                        </span>
                      </div>

                      <h4 className="text-lg font-bold text-white">{item.title}</h4>
                      <p className="text-xs text-green-300/90 bg-gray-950 border border-gray-800 rounded-lg px-3 py-2">
                        {reason}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-4 bg-gray-950/60 border-t border-gray-800 flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-green-400 font-bold text-lg">
                      <IndianRupee className="w-4 h-4" />
                      <span>{Number(item.pricePerDay || 0).toLocaleString('en-IN')}</span>
                      <span className="text-xs font-normal text-gray-400 ml-1">/ day</span>
                    </div>

                    <Link
                      href={`/equipment/${item._id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-600 hover:bg-green-500 text-white text-xs font-semibold transition"
                    >
                      <span>View & Rent</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}