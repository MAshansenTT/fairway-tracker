import { useState, useEffect } from 'react';
import { DEFAULT_BAG } from '../data/clubs';
import { getSetting, setSetting } from '../utils/db';

export default function Bag() {
  const [clubs, setClubs] = useState(DEFAULT_BAG);
  const [editing, setEditing] = useState(null);
  const [newClub, setNewClub] = useState({ name: '', category: 'iron', avgDistance: 150 });
  const [showAdd, setShowAdd] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getSetting('bag').then((bag) => {
      if (bag) setClubs(bag);
    });
  }, []);

  const save = async (updated) => {
    setClubs(updated);
    await setSetting('bag', updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const updateDistance = (id, distance) => {
    const updated = clubs.map((c) =>
      c.id === id ? { ...c, avgDistance: parseInt(distance) || 0 } : c
    );
    save(updated);
    setEditing(null);
  };

  const removeClub = (id) => {
    save(clubs.filter((c) => c.id !== id));
  };

  const addClub = () => {
    if (!newClub.name.trim()) return;
    const id = newClub.name.toLowerCase().replace(/\s+/g, '-');
    save([...clubs, { ...newClub, id }]);
    setNewClub({ name: '', category: 'iron', avgDistance: 150 });
    setShowAdd(false);
  };

  const resetBag = () => {
    if (confirm('Reset bag to defaults?')) {
      save(DEFAULT_BAG);
    }
  };

  const categoryOrder = ['wood', 'hybrid', 'iron', 'wedge', 'putter'];
  const grouped = categoryOrder
    .map((cat) => ({
      category: cat,
      clubs: clubs.filter((c) => c.category === cat),
    }))
    .filter((g) => g.clubs.length > 0);

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      <div className="px-4 pt-12 pb-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-white">My Bag</h1>
            <p className="text-slate-400 text-sm mt-1">{clubs.length} clubs</p>
          </div>
          {saved && (
            <span className="text-emerald-400 text-xs animate-pulse">Saved</span>
          )}
        </div>
      </div>

      <div className="px-4 space-y-4">
        {grouped.map((group) => (
          <div key={group.category}>
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 capitalize">
              {group.category}s
            </h2>
            <div className="space-y-1">
              {group.clubs.map((club) => (
                <div
                  key={club.id}
                  className="bg-slate-800/60 rounded-lg px-4 py-3 flex items-center justify-between"
                >
                  <span className="text-white text-sm font-medium">{club.name}</span>
                  <div className="flex items-center gap-3">
                    {editing === club.id ? (
                      <input
                        type="number"
                        defaultValue={club.avgDistance}
                        onBlur={(e) => updateDistance(club.id, e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && updateDistance(club.id, e.target.value)}
                        autoFocus
                        className="w-16 bg-slate-700 text-white text-sm text-center rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    ) : (
                      <button
                        onClick={() => setEditing(club.id)}
                        className="text-slate-400 text-sm hover:text-white"
                      >
                        {club.avgDistance}m
                      </button>
                    )}
                    <button
                      onClick={() => removeClub(club.id)}
                      className="text-slate-600 hover:text-red-400 text-sm"
                    >
                      &times;
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Add club */}
        {showAdd ? (
          <div className="bg-slate-800 rounded-xl p-4 space-y-3">
            <input
              type="text"
              placeholder="Club name"
              value={newClub.name}
              onChange={(e) => setNewClub({ ...newClub, name: e.target.value })}
              className="w-full bg-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <div className="flex gap-2">
              <select
                value={newClub.category}
                onChange={(e) => setNewClub({ ...newClub, category: e.target.value })}
                className="flex-1 bg-slate-700 text-white rounded-lg px-3 py-2 text-sm"
              >
                {categoryOrder.map((c) => (
                  <option key={c} value={c} className="capitalize">{c}</option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Avg distance (m)"
                value={newClub.avgDistance}
                onChange={(e) => setNewClub({ ...newClub, avgDistance: parseInt(e.target.value) || 0 })}
                className="w-24 bg-slate-700 text-white rounded-lg px-3 py-2 text-sm text-center focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowAdd(false)} className="flex-1 bg-slate-700 text-slate-300 rounded-lg py-2 text-sm">
                Cancel
              </button>
              <button onClick={addClub} className="flex-1 bg-emerald-600 text-white rounded-lg py-2 text-sm font-medium">
                Add Club
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowAdd(true)}
            className="w-full bg-slate-800/60 border border-dashed border-slate-700 rounded-xl py-3 text-slate-400 text-sm"
          >
            + Add Club
          </button>
        )}

        {/* Reset */}
        <button
          onClick={resetBag}
          className="w-full text-slate-600 text-xs py-2"
        >
          Reset to default bag
        </button>
      </div>
    </div>
  );
}
