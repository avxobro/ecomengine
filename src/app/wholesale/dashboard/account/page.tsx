'use client';

import { useState, useEffect } from 'react';
import { User, Mail, Phone, Lock, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function WholesaleAccountPage() {
    const [profile, setProfile] = useState({ name: '', email: '', phone: '' });
    const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch('/api/account/auth/check');
                const data = await res.json();
                if (data.authenticated) {
                    setProfile({
                        name: data.user?.name || '',
                        email: data.user?.email || '',
                        phone: data.user?.phone || '',
                    });
                }
            } catch (error) {
                // ignore
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    if (loading) {
        return (
            <div className="p-6 lg:p-10 flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-6 w-6 text-white/20 animate-spin" />
            </div>
        );
    }

    return (
        <div className="p-6 lg:p-10 max-w-2xl">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white tracking-tight">Account</h1>
                <p className="text-white/40 mt-1 text-sm">Manage your wholesale account settings</p>
            </div>

            {/* Profile Section */}
            <div className="bg-[#111] rounded-2xl border border-white/5 p-6 mb-6">
                <h2 className="text-sm font-semibold text-white mb-6 flex items-center gap-2">
                    <User className="h-4 w-4 text-white/30" /> Profile Information
                </h2>
                <div className="space-y-5">
                    <div>
                        <label className="text-xs text-white/30 font-medium uppercase tracking-wider mb-2 block">Full Name</label>
                        <div className="flex items-center gap-3 bg-[#0a0a0a] border border-white/5 rounded-xl px-4 py-3">
                            <User className="h-4 w-4 text-white/15" />
                            <input
                                type="text"
                                value={profile.name}
                                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                className="flex-1 bg-transparent text-sm !text-white placeholder:text-white/15 focus:outline-none [color-scheme:dark]"
                                placeholder="Your name"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs text-white/30 font-medium uppercase tracking-wider mb-2 block">Email Address</label>
                        <div className="flex items-center gap-3 bg-[#0a0a0a] border border-white/5 rounded-xl px-4 py-3">
                            <Mail className="h-4 w-4 text-white/15" />
                            <input
                                type="email"
                                value={profile.email}
                                disabled
                                className="flex-1 bg-transparent text-sm !text-white/40 focus:outline-none cursor-not-allowed [color-scheme:dark]"
                            />
                        </div>
                        <p className="text-[11px] text-white/15 mt-1.5">Contact us to change your email address</p>
                    </div>
                    <div>
                        <label className="text-xs text-white/30 font-medium uppercase tracking-wider mb-2 block">Phone Number</label>
                        <div className="flex items-center gap-3 bg-[#0a0a0a] border border-white/5 rounded-xl px-4 py-3">
                            <Phone className="h-4 w-4 text-white/15" />
                            <input
                                type="tel"
                                value={profile.phone}
                                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                className="flex-1 bg-transparent text-sm !text-white placeholder:text-white/15 focus:outline-none [color-scheme:dark]"
                                placeholder="Your phone number"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Password Section */}
            <div className="bg-[#111] rounded-2xl border border-white/5 p-6">
                <h2 className="text-sm font-semibold text-white mb-6 flex items-center gap-2">
                    <Lock className="h-4 w-4 text-white/30" /> Change Password
                </h2>
                <div className="space-y-5">
                    <div>
                        <label className="text-xs text-white/30 font-medium uppercase tracking-wider mb-2 block">Current Password</label>
                        <div className="flex items-center gap-3 bg-[#0a0a0a] border border-white/5 rounded-xl px-4 py-3">
                            <Lock className="h-4 w-4 text-white/15" />
                            <input
                                type="password"
                                value={passwords.current}
                                onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                                className="flex-1 bg-transparent text-sm !text-white placeholder:text-white/15 focus:outline-none [color-scheme:dark]"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs text-white/30 font-medium uppercase tracking-wider mb-2 block">New Password</label>
                        <div className="flex items-center gap-3 bg-[#0a0a0a] border border-white/5 rounded-xl px-4 py-3">
                            <Lock className="h-4 w-4 text-white/15" />
                            <input
                                type="password"
                                value={passwords.new}
                                onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                                className="flex-1 bg-transparent text-sm !text-white placeholder:text-white/15 focus:outline-none [color-scheme:dark]"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs text-white/30 font-medium uppercase tracking-wider mb-2 block">Confirm New Password</label>
                        <div className="flex items-center gap-3 bg-[#0a0a0a] border border-white/5 rounded-xl px-4 py-3">
                            <Lock className="h-4 w-4 text-white/15" />
                            <input
                                type="password"
                                value={passwords.confirm}
                                onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                                className="flex-1 bg-transparent text-sm !text-white placeholder:text-white/15 focus:outline-none [color-scheme:dark]"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>
                    <button
                        disabled={!passwords.current || !passwords.new || passwords.new !== passwords.confirm}
                        className="w-full py-3.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white text-sm font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        Update Password
                    </button>
                </div>
            </div>
        </div>
    );
}
