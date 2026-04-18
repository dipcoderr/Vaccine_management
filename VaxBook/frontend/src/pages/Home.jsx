import React, { useState, useEffect } from 'react';
import axios from 'axios';
import SearchBar from '../components/SearchBar';
import VaccineCard from '../components/VaccineCard';
import { SearchX, AlertTriangle } from 'lucide-react';

const Home = () => {
  const [vaccines, setVaccines] = useState([]);
  const [slots, setSlots] = useState([]);
  const [alternatives, setAlternatives] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [lastSearchParams, setLastSearchParams] = useState({});

  useEffect(() => {
    const fetchVaccines = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/vaccines');
        setVaccines(data);
      } catch (error) {
        console.error('Error fetching vaccines', error);
      }
    };
    fetchVaccines();
    // Do an initial search to show all upcoming slots
    handleSearch({ query: '', vaccineId: '', date: '' });
  }, []);

  const handleSearch = async (params) => {
    setLoading(true);
    setSearched(true);
    setLastSearchParams(params);
    try {
      const { data } = await axios.get('http://localhost:5000/api/slots/search', { params });
      setSlots(data.slots);
      setAlternatives(data.alternatives || []);
    } catch (error) {
      console.error('Search failed', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBooked = () => {
    // Refresh search results after booking
    handleSearch(lastSearchParams);
  };

  return (
    <div>
      <section className="hero">
        <div className="container">
          <h1 className="animate-fade-in">Find & Book Vaccines</h1>
          <p className="text-muted mb-8 animate-fade-in" style={{ fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto 32px auto' }}>
            Check real-time availability, compare prices, and secure your vaccination slot instantly without overbooking.
          </p>
          <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <SearchBar onSearch={handleSearch} vaccines={vaccines} />
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: '40px 20px' }}>
        {loading ? (
          <div className="flex justify-center py-12"><div className="spinner"></div>Loading...</div>
        ) : (
          <>
            {searched && slots.length === 0 && alternatives.length === 0 && (
              <div className="glass-panel text-center py-12 flex flex-col items-center">
                <SearchX size={48} className="text-muted mb-4" />
                <h3>No slots found</h3>
                <p className="text-muted mt-2">Try adjusting your search criteria or date.</p>
              </div>
            )}

            {/* Main Results */}
            {slots.length > 0 && (
              <div className="mb-8">
                <h2 className="mb-6 flex items-center gap-2">Search Results</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                  {slots.map(slot => (
                    <VaccineCard key={slot._id} slot={slot} onBooked={handleBooked} />
                  ))}
                </div>
              </div>
            )}

            {/* Alternatives (Harder Version Requirement) */}
            {alternatives.length > 0 && (
              <div className="mt-12 pt-8" style={{ borderTop: '1px solid var(--glass-border)' }}>
                <div className="flex items-center gap-3 mb-6">
                  <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '12px', borderRadius: '50%' }}>
                    <AlertTriangle className="text-warning" size={24} />
                  </div>
                  <div>
                    <h2 style={{ color: 'var(--warning)' }}>Out of Stock?</h2>
                    <p className="text-muted">The requested vaccine is unavailable. Here are some alternatives in stock for your criteria.</p>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                  {alternatives.map(slot => (
                    <VaccineCard key={slot._id} slot={slot} isAlternative={true} onBooked={handleBooked} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default Home;
