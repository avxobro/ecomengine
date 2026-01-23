'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export default function Header() {
    const [open, setOpen] = useState(false);

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex h-20 items-center justify-between">
                    <div className="flex-shrink-0">
                        <Link href="/" className="text-2xl font-bold font-serif tracking-tight text-gray-900">
                            Fairway Brands
                        </Link>
                    </div>
                    
                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-4">
                        <Link
                            href="/wholesale/login"
                            className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                        >
                            Wholesale Login
                        </Link>
                        <Link
                            href="#contact"
                            className="rounded-full bg-black px-6 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-gray-800 transition-colors"
                        >
                            Get in Touch
                        </Link>
                    </div>

                    {/* Mobile Menu */}
                    <div className="md:hidden">
                        <Sheet open={open} onOpenChange={setOpen}>
                            <SheetTrigger asChild>
                                <button className="p-2 text-gray-700 hover:text-gray-900">
                                    <Menu className="h-6 w-6" />
                                </button>
                            </SheetTrigger>
                            <SheetContent side="right" className="w-[300px] sm:w-[400px] p-6">
                                <nav className="flex flex-col gap-6 mt-8">
                                    <Link
                                        href="/wholesale/login"
                                        className="text-lg font-medium text-gray-700 hover:text-gray-900 transition-colors"
                                        onClick={() => setOpen(false)}
                                    >
                                        Wholesale Login
                                    </Link>
                                    <Link
                                        href="#contact"
                                        className="text-lg font-medium text-gray-700 hover:text-gray-900 transition-colors"
                                        onClick={() => setOpen(false)}
                                    >
                                        Get in Touch
                                    </Link>
                                </nav>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </div>
        </header>
    );
}
