'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Calendar,
  CreditCard,
  ShieldCheck,
  KeyRound,
  Power,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Tractor,
  PlusCircle,
  UserCheck,
  Trash2,
  MapPin,
  Pencil,
  X,
} from 'lucide-react';
import api from '@/lib/api';

interface BookingItem {
  _id: string;
  equipment?: {
    _id?: string;
    title?: string;
    category?: string;
    pricePerDay?: number;
    images?: string[];
  };
  renter?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  startDate: string;
  endDate: string;
  totalDays?: number;
  totalPrice?: number;
  totalAmount?: number;
  status?: string;
  paymentStatus?: string;
  escrowStatus?: string;
  activationToken?: string;
  isDeviceActive?: boolean;
}

interface MachineItem {
  _id: string;
  title: string;
  category: string;
  pricePerDay: number;
  description?: string;
  images?: string[];
  location?:
    | string
    | {
        villageOrCity?: string;
        district?: string;
        state?: string;
      };
  owner?: string | { _id?: string; name?: string };
}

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

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'my' | 'owner' | 'machines'>('my');

  const [myBookings, setMyBookings] = useState<BookingItem[]>([]);
  const [ownerRequests, setOwnerRequests] = useState<BookingItem[]>([]);
  const [myMachines, setMyMachines] = useState<MachineItem[]>([]);

  const [editingMachine, setEditingMachine] = useState<MachineItem | null>(null);
  const [editForm, setEditForm] = useState({
    title: '',
    category: 'Tractor',
    pricePerDay: '',
    description: '',
    villageOrCity: '',
    district: '',
    state: 'Uttar Pradesh',
    imageUrl: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [generatedTokens, setGeneratedTokens] = useState<Record<string, string>>({});

  const isOwner = user?.role === 'owner' || user?.role === 'admin';

  const fetchDashboardData = async (currentUser: any) => {
    try {
      setLoading(true);

      const myRes = await api.get('/bookings/my-bookings');
      const myList = Array.isArray(myRes.data)
        ? myRes.data
        : myRes.data.bookings || myRes.data.data || [];
      setMyBookings(myList);

      if (currentUser?.role === 'owner' || currentUser?.role === 'admin') {
        try {
          const ownerRes = await api.get('/bookings/owner-requests');
          const ownerList = Array.isArray(ownerRes.data)
            ? ownerRes.data
            : ownerRes.data.bookings || ownerRes.data.data || [];
          setOwnerRequests(ownerList);
        } catch {
          setOwnerRequests([]);
        }

        try {
          const eqRes = await api.get('/equipment');
          const allEq = Array.isArray(eqRes.data)
            ? eqRes.data
            : eqRes.data.equipment || eqRes.data.data || [];

          const userId = currentUser?._id || currentUser?.id;
          const filteredMachines = allEq.filter((eq: any) => {
            const ownerId =
              typeof eq.owner === 'string' ? eq.owner : eq.owner?._id;
            return userId ? ownerId === userId : true;
          });
          setMyMachines(filteredMachines);
        } catch {
          setMyMachines([]);
        }
      }
    } catch (err: any) {
      setToast({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load dashboard data.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);
    if (parsedUser?.role === 'owner' || parsedUser?.role === 'admin') {
      setActiveTab('owner');
    }
    fetchDashboardData(parsedUser);
  }, [router]);

  const handleAction = async (
    bookingId: string,
    endpoint: string,
    method: 'put' | 'post',
    successMsg: string,
    bodyData: any = {}
  ) => {
    setToast(null);
    setActionLoadingId(bookingId);
    try {
      const { data } =
        method === 'put'
          ? await api.put(endpoint, bodyData)
          : await api.post(endpoint, bodyData);

      const tokenFromRes =
        data?.activationToken || data?.token || data?.data?.activationToken;
      if (tokenFromRes) {
        setGeneratedTokens((prev) => ({ ...prev, [bookingId]: tokenFromRes }));
      }

      setToast({ type: 'success', text: data?.message || successMsg });
      await fetchDashboardData(user);
    } catch (err: any) {
      setToast({
        type: 'error',
        text: err.response?.data?.message || 'Action failed. Please check booking status.',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const openEditModal = (machine: MachineItem) => {
    const locObj =
      typeof machine.location === 'object' && machine.location !== null
        ? machine.location
        : null;

    setEditingMachine(machine);
    setEditForm({
      title: machine.title || '',
      category: machine.category || 'Tractor',
      pricePerDay: String(machine.pricePerDay || ''),
      description: machine.description || '',
      villageOrCity:
        locObj?.villageOrCity ||
        (typeof machine.location === 'string' ? machine.location : ''),
      district: locObj?.district || 'Agra',
      state: locObj?.state || 'Uttar Pradesh',
      imageUrl: Array.isArray(machine.images) && machine.images[0] ? machine.images[0] : '',
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMachine) return;

    setToast(null);
    setSavingEdit(true);
    try {
      const payload: Record<string, any> = {
        title: editForm.title.trim(),
        category: editForm.category,
        pricePerDay: Number(editForm.pricePerDay),
        description: editForm.description.trim(),
        location: {
          villageOrCity: editForm.villageOrCity.trim(),
          district: editForm.district.trim(),
          state: editForm.state.trim(),
        },
      };

      if (editForm.imageUrl.trim()) {
        payload.images = [editForm.imageUrl.trim()];
      }

      await api.put(`/equipment/${editingMachine._id}`, payload);
      setToast({ type: 'success', text: 'Machine details updated successfully!' });
      setEditingMachine(null);
      await fetchDashboardData(user);
    } catch (err: any) {
      setToast({
        type: 'error',
        text: err.response?.data?.message || 'Could not update machine.',
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteMachine = async (machineId: string) => {
    setToast(null);
    setActionLoadingId(machineId);
    try {
      await api.delete(`/equipment/${machineId}`);
      setToast({ type: 'success', text: 'Machine deleted successfully.' });
      await fetchDashboardData(user);
    } catch (err: any) {
      setToast({
        type: 'error',
        text: err.response?.data?.message || 'Could not delete machine.',
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const activeBookings = activeTab === 'owner' ? ownerRequests : myBookings;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-6">
      {/* Top Header */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-white">
              Welcome, {user?.name || 'User'}
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold uppercase rounded-full bg-green-950 text-green-400 border border-green-800">
              {user?.role || 'renter'}
            </span>
          </div>
          <p className="text-sm text-gray-400">
            Manage rentals, escrow payments, IoT machine activation tokens, and listings
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isOwner && (
            <Link
              href="/add-equipment"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-500 text-white text-sm font-semibold transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>List New Machine</span>
            </Link>
          )}
          <Link
            href="/"
            className="px-4 py-2.5 rounded-xl bg-gray-950 hover:bg-gray-800 border border-gray-800 text-gray-300 text-sm font-medium transition"
          >
            Browse Machines
          </Link>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
            toast.type === 'success'
              ? 'bg-green-950/60 border-green-700 text-green-300'
              : 'bg-red-950/60 border-red-800 text-red-300'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Role Tabs */}
      <div className="flex flex-wrap gap-3 border-b border-gray-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('my')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
            activeTab === 'my'
              ? 'bg-green-600 text-white'
              : 'bg-gray-900 text-gray-400 hover:text-white border border-gray-800'
          }`}
        >
          My Rentals ({myBookings.length})
        </button>

        {isOwner && (
          <>
            <button
              type="button"
              onClick={() => setActiveTab('owner')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                activeTab === 'owner'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-900 text-gray-400 hover:text-white border border-gray-800'
              }`}
            >
              Owner Booking Requests ({ownerRequests.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('machines')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                activeTab === 'machines'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-900 text-gray-400 hover:text-white border border-gray-800'
              }`}
            >
              My Listed Machines ({myMachines.length})
            </button>
          </>
        )}
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-40 rounded-2xl bg-gray-900 border border-gray-800 animate-pulse"
            />
          ))}
        </div>
      ) : activeTab === 'machines' && isOwner ? (
        myMachines.length === 0 ? (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center space-y-3">
            <Tractor className="w-10 h-10 text-gray-600 mx-auto" />
            <h3 className="text-lg font-semibold text-white">No machines listed yet</h3>
            <p className="text-sm text-gray-400">
              Click &ldquo;List New Machine&rdquo; to publish your tractor, harvester, or thresher.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myMachines.map((machine) => {
              const loc =
                typeof machine.location === 'string'
                  ? machine.location
                  : [machine.location?.villageOrCity, machine.location?.district]
                      .filter(Boolean)
                      .join(', ') || 'Agra, UP';
              const isBusy = actionLoadingId === machine._id;

              return (
                <div
                  key={machine._id}
                  className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 text-xs rounded-full bg-green-950 text-green-400 border border-green-800/60">
                        {machine.category}
                      </span>
                      <span className="text-lg font-extrabold text-green-400">
                        ₹{Number(machine.pricePerDay || 0).toLocaleString('en-IN')}/day
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white">{machine.title}</h3>
                    <p className="text-xs text-gray-400 line-clamp-2">
                      {machine.description || 'Listed on AgriRent AI marketplace.'}
                    </p>
                    <p className="inline-flex items-center gap-1 text-xs text-gray-400">
                      <MapPin className="w-3.5 h-3.5 text-green-400" />
                      {loc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-800 flex items-center justify-between gap-2">
                    <Link
                      href={`/equipment/${machine._id}`}
                      className="text-xs font-semibold text-green-400 hover:underline"
                    >
                      View Listing →
                    </Link>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => openEditModal(machine)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-950/60 hover:bg-amber-900/70 border border-amber-700/60 text-amber-300 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDeleteMachine(machine._id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-950/60 hover:bg-red-900/70 border border-red-800/60 text-red-300 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : activeBookings.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center space-y-3">
          <Tractor className="w-10 h-10 text-gray-600 mx-auto" />
          <h3 className="text-lg font-semibold text-white">No bookings found here yet</h3>
          <p className="text-sm text-gray-400">
            {activeTab === 'owner'
              ? 'When farmers book your listed machines, requests will appear here.'
              : 'Explore tractors, harvesters, and threshers to place your first rental booking.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeBookings.map((booking) => {
            const amount = booking.totalPrice ?? booking.totalAmount ?? 0;
            const currentToken =
              generatedTokens[booking._id] || booking.activationToken;
            const isBusy = actionLoadingId === booking._id;

            return (
              <div
                key={booking._id}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-white">
                        {booking.equipment?.title || 'Agricultural Equipment'}
                      </h3>
                      <span className="px-2.5 py-0.5 text-xs rounded-full bg-gray-800 text-green-400 border border-gray-700">
                        {booking.status || 'Pending'}
                      </span>
                      {(booking.escrowStatus || booking.paymentStatus) && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs rounded-full bg-blue-950/70 text-blue-300 border border-blue-800/60">
                          <ShieldCheck className="w-3 h-3" />
                          Escrow: {booking.escrowStatus || booking.paymentStatus}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-green-400" />
                        {formatDate(booking.startDate)} → {formatDate(booking.endDate)}
                      </span>
                      {activeTab === 'owner' && booking.renter?.name && (
                        <span className="inline-flex items-center gap-1.5 text-gray-300">
                          <UserCheck className="w-3.5 h-3.5 text-green-400" />
                          Renter: {booking.renter.name}{' '}
                          {booking.renter.phone ? `(${booking.renter.phone})` : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-left md:text-right">
                    <span className="text-xs text-gray-400 block">Total Amount</span>
                    <span className="text-2xl font-extrabold text-green-400">
                      ₹{Number(amount).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {currentToken && (
                  <div className="p-3 rounded-xl bg-gray-950 border border-green-800/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-gray-400">IoT Machine Unlock Token:</span>
                    <code className="px-2.5 py-1 rounded bg-green-950 text-green-300 font-mono font-bold">
                      {currentToken}
                    </code>
                  </div>
                )}

                <div className="pt-3 border-t border-gray-800 flex flex-wrap gap-2.5">
                  {activeTab === 'my' && (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleAction(
                            booking._id,
                            `/bookings/${booking._id}/pay`,
                            'put',
                            'Escrow payment deposited successfully!'
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold transition cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Pay to Escrow</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleAction(
                            booking._id,
                            `/bookings/${booking._id}/generate-token`,
                            'post',
                            'IoT activation token generated!'
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-semibold transition cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Generate IoT Token</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleAction(
                            booking._id,
                            `/bookings/${booking._id}/activate-device`,
                            'post',
                            'Machine IoT lock activated!',
                            currentToken ? { token: currentToken } : {}
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold transition cursor-pointer"
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>Activate Machine</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleAction(
                            booking._id,
                            `/bookings/${booking._id}/release`,
                            'put',
                            'Escrow funds released to owner!'
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-green-700 hover:bg-green-600 disabled:opacity-50 text-white text-xs font-semibold transition cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Release Escrow</span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      handleAction(
                        booking._id,
                        `/bookings/${booking._id}/refund`,
                        'put',
                        'Escrow refund processed!'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-800 hover:bg-red-950/80 border border-gray-700 hover:border-red-800 disabled:opacity-50 text-gray-300 hover:text-red-300 text-xs font-semibold transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Refund Escrow</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Machine Modal */}
      {editingMachine && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h2 className="text-lg font-bold text-white">Edit Machine Details</h2>
              <button
                type="button"
                onClick={() => setEditingMachine(null)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-950 border border-gray-800 focus:border-green-500 text-sm text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">
                    Category
                  </label>
                  <select
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-gray-950 border border-gray-800 focus:border-green-500 text-sm text-white focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">
                    Price Per Day (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editForm.pricePerDay}
                    onChange={(e) =>
                      setEditForm({ ...editForm, pricePerDay: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-gray-950 border border-gray-800 focus:border-green-500 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">
                    Village / City
                  </label>
                  <input
                    type="text"
                    value={editForm.villageOrCity}
                    onChange={(e) =>
                      setEditForm({ ...editForm, villageOrCity: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-gray-950 border border-gray-800 focus:border-green-500 text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">
                    District
                  </label>
                  <input
                    type="text"
                    value={editForm.district}
                    onChange={(e) => setEditForm({ ...editForm, district: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-gray-950 border border-gray-800 focus:border-green-500 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={editForm.imageUrl}
                  onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-950 border border-gray-800 focus:border-green-500 text-sm text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-950 border border-gray-800 focus:border-green-500 text-sm text-white focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingMachine(null)}
                  className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-gray-300 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 rounded-xl bg-green-600 hover:bg-green-500 disabled:opacity-50 text-xs font-semibold text-white transition cursor-pointer"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}