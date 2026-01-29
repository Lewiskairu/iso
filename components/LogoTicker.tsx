"use strict";
import React from 'react';

const LOGOS = [
    { name: 'Company 1', color: 'bg-red-500' },
    { name: 'Company 2', color: 'bg-blue-500' },
    { name: 'Company 3', color: 'bg-green-500' },
    { name: 'Company 4', color: 'bg-yellow-500' },
    { name: 'Company 5', color: 'bg-purple-500' },
    { name: 'Company 6', color: 'bg-pink-500' },
    { name: 'Company 7', color: 'bg-indigo-500' },
    { name: 'Company 8', color: 'bg-teal-500' },
];

interface BusinessData {
    assessmentId: string
    userId: string
    userName: string | null
    userEmail: string
    companyName: string | null
    companyLogo: string | null
    isoStandardName: string
    complianceScore: number | null
    completedAt: Date | null
}

interface LogoTickerProps {
    businesses?: BusinessData[]
}

const STATIC_LOGOS = [
    { name: 'Company 1', color: 'bg-red-500' },
    { name: 'Company 2', color: 'bg-blue-500' },
    { name: 'Company 3', color: 'bg-green-500' },
    { name: 'Company 4', color: 'bg-yellow-500' },
    { name: 'Company 5', color: 'bg-purple-500' },
    { name: 'Company 6', color: 'bg-pink-500' },
    { name: 'Company 7', color: 'bg-indigo-500' },
    { name: 'Company 8', color: 'bg-teal-500' },
];

export default function LogoTicker({ businesses = [] }: LogoTickerProps) {
    const hasRealData = businesses && businesses.length > 0;

    interface LogoItem {
        id: string;
        name: string;
        logo?: string | null;
        color: string;
        score: number | null;
    }

    const displayItems: LogoItem[] = hasRealData
        ? businesses.map((b, i) => ({
            id: b.assessmentId,
            name: b.companyName || b.userName || b.userEmail || 'Anonymous',
            logo: b.companyLogo,
            color: ['bg-blue-600', 'bg-green-600', 'bg-indigo-600', 'bg-purple-600'][i % 4],
            score: b.complianceScore
        }))
        : STATIC_LOGOS.map((l, i) => ({ ...l, id: `static-${i}`, logo: null, score: null }));

    // Duplicate logic for seamless scroll
    const scrollingItems = [...displayItems, ...displayItems, ...displayItems];

    return (
        <div className="bg-white rounded-lg shadow-lg p-4 h-full flex flex-col">
            <h3 className="text-lg font-bold text-gray-900 mb-4 text-center border-b pb-2">
                {hasRealData ? 'Recent Certifications' : 'Certified Partners'}
            </h3>
            <div className="flex-1 overflow-hidden relative" style={{ height: '400px' }}>
                <div className="space-y-4 animate-vertical-scroll">
                    {scrollingItems.map((item, index) => (
                        <div
                            key={`${item.id}-${index}`}
                            className={`p-4 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between transform transition-all duration-500 hover:scale-105 bg-white`}
                        >
                            <div className="flex items-center">
                                {item.logo ? (
                                    <div className="w-12 h-12 rounded-full overflow-hidden mr-3 border border-gray-100">
                                        <img src={item.logo} alt={item.name} className="w-full h-full object-cover" />
                                    </div>
                                ) : (
                                    <div className={`w-12 h-12 rounded-full ${item.color} flex items-center justify-center text-white font-bold mr-3`}>
                                        {item.name.charAt(0).toUpperCase()}
                                    </div>
                                )}
                                <div>
                                    <span className="font-medium text-gray-700 block text-sm">{item.name}</span>
                                    {typeof item.score === 'number' && (
                                        <span className="text-xs text-green-600 font-semibold">{item.score.toFixed(0)}% Score</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="mt-4 text-center">
                <button className="text-sm text-blue-600 font-medium hover:underline">
                    View All {hasRealData ? 'Assessments' : 'Partners'}
                </button>
            </div>

            <style jsx>{`
        @keyframes vertical-scroll {
          0% { transform: translateY(0); }
          100% { transform: translateY(-50%); }
        }
        .animate-vertical-scroll {
          animation: vertical-scroll ${Math.max(20, scrollingItems.length * 2)}s linear infinite;
        }
        .animate-vertical-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
        </div>
    );
}
