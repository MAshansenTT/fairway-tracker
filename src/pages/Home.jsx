import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import courses from '../data/courses';

export default function Home() {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const filtered = courses.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-b from-emerald-900 to-slate-950 px-4 pt-12 pb-8">
        <h1 className="text-2xl font-bold text-white">FairwayTracker</h1>
        <p className="text-emerald-300 text-sm mt-1">Track every shot. Improve every round.</p>
      </div>

      {/* Search */}
      <div className="px-4 -mt-4">
        <input
          type="text"
          placeholder="Search courses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Quick start */}
      <div className="px-4 mt-6">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Select Course
        </h2>
        <div className="space-y-2">
          {filtered.map((course) => (
            <button
              key={course.id}
              onClick={() => navigate(`/setup/${course.id}`)}
              className="w-full bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/50 rounded-xl p-4 text-left transition-colors active:scale-[0.98]"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-white font-semibold text-sm">{course.name}</div>
                  <div className="text-slate-400 text-xs mt-0.5">{course.location}</div>
                </div>
                <div className="text-right">
                  <div className="text-emerald-400 text-xs font-medium">
                    Par {course.holes.reduce((s, h) => s + h.par, 0)}
                  </div>
                  <div className="text-slate-500 text-[10px] mt-0.5">
                    {course.holes.length} holes
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-2 text-[10px] text-slate-500">
                <span>Rating: {course.rating}</span>
                <span>Slope: {course.slope}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <p className="text-sm">No courses found</p>
        </div>
      )}
    </div>
  );
}
