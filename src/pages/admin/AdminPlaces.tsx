import { useState } from 'react';
import { Map, Edit, Trash2, Plus } from 'lucide-react';
import { places } from '../../data/demoData';
import { formatMoney } from '../../lib/utils';

export default function AdminPlaces() {
  const [query, setQuery] = useState('');

  const filtered = places.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    p.region.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-lg sm:text-xl text-savanna-900 flex items-center gap-2">
            <Map size={20} className="text-savanna-600" /> All Places ({places.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">Manage tourist destinations</p>
        </div>
        <button
          type="button"
          onClick={() => alert('Add place — demo only')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-savanna-600 text-white text-sm font-semibold hover:bg-savanna-700 transition self-start sm:self-auto"
        >
          <Plus size={16} /> Add Place
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-savanna-200 overflow-hidden">
        <div className="p-3 border-b border-savanna-100">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search places..."
            className="w-full px-3 py-2 rounded-xl border border-savanna-200 text-sm focus:outline-none focus:ring-2 focus:ring-savanna-400"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm min-w-[600px]">
            <thead className="bg-savanna-50">
              <tr>
                <th className="text-left px-3 sm:px-5 py-2.5 font-semibold text-savanna-900">Place</th>
                <th className="text-left px-3 py-2.5 font-semibold text-savanna-900">Region</th>
                <th className="text-left px-3 py-2.5 font-semibold text-savanna-900">Category</th>
                <th className="text-right px-3 py-2.5 font-semibold text-savanna-900">Entry Fee</th>
                <th className="text-center px-3 py-2.5 font-semibold text-savanna-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-t border-savanna-100">
                  <td className="px-3 sm:px-5 py-2.5 font-medium text-savanna-900">{p.name}</td>
                  <td className="px-3 py-2.5 text-slate-600">{p.region}</td>
                  <td className="px-3 py-2.5">
                    <span className="text-[10px] bg-savanna-100 text-savanna-800 px-2 py-0.5 rounded-full capitalize">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold">
                    ${p.entryFees.nonResident}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => alert('Edit — demo')}
                        className="p-1.5 rounded-lg hover:bg-savanna-50 text-savanna-600"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => alert('Delete — demo')}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}