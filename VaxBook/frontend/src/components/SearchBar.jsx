import React, { useState } from 'react';
import { Search, MapPin, Calendar, Syringe } from 'lucide-react';

const SearchBar = ({ onSearch, vaccines }) => {
  const [query, setQuery] = useState('');
  const [vaccineId, setVaccineId] = useState('');
  const [date, setDate] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({ query, vaccineId, date });
  };

  return (
    <form onSubmit={handleSubmit} className="glass-panel" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
      <div className="flex items-center gap-2" style={{ flex: '1', minWidth: '200px' }}>
        <MapPin className="text-muted" size={20} />
        <input 
          type="text" 
          placeholder="City, Pincode or Hospital" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ width: '100%', background: 'transparent', border: 'none', padding: '8px 0', outline: 'none' }}
        />
      </div>
      
      <div style={{ width: '1px', height: '24px', background: 'var(--glass-border)' }} className="hidden md:block"></div>
      
      <div className="flex items-center gap-2" style={{ flex: '1', minWidth: '150px' }}>
        <Syringe className="text-muted" size={20} />
        <select 
          value={vaccineId}
          onChange={(e) => setVaccineId(e.target.value)}
          style={{ width: '100%', background: 'transparent', border: 'none', padding: '8px 0', outline: 'none', cursor: 'pointer' }}
        >
          <option value="" style={{ background: 'var(--bg-surface)' }}>All Vaccines</option>
          {vaccines.map(v => (
            <option key={v._id} value={v._id} style={{ background: 'var(--bg-surface)' }}>{v.name}</option>
          ))}
        </select>
      </div>

      <div style={{ width: '1px', height: '24px', background: 'var(--glass-border)' }} className="hidden md:block"></div>

      <div className="flex items-center gap-2" style={{ flex: '1', minWidth: '150px' }}>
        <Calendar className="text-muted" size={20} />
        <input 
          type="date" 
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={{ width: '100%', background: 'transparent', border: 'none', padding: '8px 0', outline: 'none', colorScheme: 'dark' }}
        />
      </div>

      <button type="submit" className="btn btn-primary" style={{ minWidth: '120px' }}>
        <Search size={18} /> Search
      </button>
    </form>
  );
};

export default SearchBar;
