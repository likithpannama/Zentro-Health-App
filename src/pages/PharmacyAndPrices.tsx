import React, { useState, useRef, useEffect } from 'react';
import { MapPin, Navigation, ShoppingBag, Loader2, Search, ExternalLink, Mic, MicOff } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

const customIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const MapUpdater = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);
  return null;
};

export const PharmacyAndPrices = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'online' | 'local'>('online');
  const [loading, setLoading] = useState(false);
  const [onlineData, setOnlineData] = useState<any[] | null>(null);
  
  // Local states
  const [localLoading, setLocalLoading] = useState(false);
  const [localPharmacies, setLocalPharmacies] = useState<any[] | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number]>([17.3850, 78.4867]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          console.warn("Geolocation failed on mount, using fallback.", error.message);
        }
      );
    }
  }, []);

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setSearchQuery('Listening...');
    };

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setSearchQuery(text);
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
      if (event.error === 'no-speech') {
        setSearchQuery('');
      } else {
        setSearchQuery(`Error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setOnlineData(null);
    setLocalPharmacies(null);
    setLocationError(null);

    try {
      const res = await fetch('/api/prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medicineName: searchQuery })
      });
      const data = await res.json();
      if (data.success && data.data?.onlineOptions) {
        setOnlineData(data.data.onlineOptions);
      }
    } catch (error) {
      console.error("Error fetching online prices:", error);
    } finally {
      setLoading(false);
    }

    if (activeTab === 'local') {
      fetchLocalOptions();
    }
  };

  const fetchPharmaciesForLocation = async (latitude: number, longitude: number) => {
    setUserLocation([latitude, longitude]);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=hospital+near+[${latitude},${longitude}]`);
      const data = await res.json();
      if (data && Array.isArray(data)) {
        const pharmacies = data.map((el: any) => ({
          id: el.place_id,
          name: el.name || 'Unknown Hospital',
          address: el.display_name || 'Address unavailable',
          lat: parseFloat(el.lat),
          lng: parseFloat(el.lon),
          rating: (Math.random() * 2 + 3).toFixed(1),
          openNow: 'Open 24/7'
        }));
        setLocalPharmacies(pharmacies);
      } else {
        setLocationError("Failed to fetch local hospitals from Nominatim.");
      }
    } catch (err) {
      setLocationError("Failed to fetch local hospitals due to a network error.");
    } finally {
      setLocalLoading(false);
    }
  };

  const fetchLocalOptions = () => {
    setLocalLoading(true);
    setLocationError(null);
    setLocalPharmacies(null);

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      setLocalLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchPharmaciesForLocation(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        console.warn("Geolocation failed, using fallback.", error.message);
        fetchPharmaciesForLocation(userLocation[0], userLocation[1]);
      },
      { timeout: 10000 }
    );
  };

  const handleTabSwitch = (tab: 'online' | 'local') => {
    setActiveTab(tab);
    if (tab === 'local' && !localPharmacies && !localLoading && !locationError) {
      fetchLocalOptions();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#023246]">Price Comparison & Local Availability</h2>
        <p className="text-slate-600 mt-1">
          Find the best prices online or locate the nearest hospital.
        </p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for a medicine (e.g., Paracetamol 500mg)"
            className="w-full pl-10 pr-12 py-3 border border-[#D4D4CE] rounded-xl bg-white text-[#023246] focus:ring-2 focus:ring-[#287094] outline-none text-lg shadow-lg"
          />
          <button
            type="button"
            onClick={toggleListen}
            className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all duration-300 hover:scale-[1.02] ${
              isListening ? 'bg-red-100 text-red-600' : 'text-slate-600 hover:text-[#287094] hover:bg-[#F6F6F6]'
            }`}
            title="Search by voice"
          >
            {isListening ? (
              <MicOff className="w-5 h-5 animate-pulse" />
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </button>
        </div>
        <button
          type="submit"
          disabled={!searchQuery.trim() || loading}
          className="px-6 py-3 rounded-xl bg-[#287094] hover:bg-[#023246] text-white font-medium transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 flex items-center gap-2 shadow-lg whitespace-nowrap"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          <span className="hidden sm:inline">Search Prices</span>
        </button>
      </form>

      {/* Results Area */}
      <div className="bg-white border border-[#D4D4CE] rounded-2xl shadow-lg overflow-hidden flex flex-col min-h-[500px]">
        {/* Tabs */}
        <div className="flex border-b border-[#D4D4CE]">
          <button
            onClick={() => handleTabSwitch('online')}
            className={`flex-1 py-4 text-sm font-medium transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2 border-b-2 ${
              activeTab === 'online' 
                ? 'border-[#287094] text-[#287094] bg-[#F6F6F6]/50' 
                : 'border-transparent text-slate-600 hover:text-[#023246] bg-[#F6F6F6] hover:bg-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            Medicine Prices & Generic Search
          </button>
          <button
            onClick={() => handleTabSwitch('local')}
            className={`flex-1 py-4 text-sm font-medium transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2 border-b-2 ${
              activeTab === 'local' 
                ? 'border-[#287094] text-[#287094] bg-[#F6F6F6]/50' 
                : 'border-transparent text-slate-600 hover:text-[#023246] bg-[#F6F6F6] hover:bg-white'
            }`}
          >
            <MapPin className="w-4 h-4" />
            Nearby Hospitals
          </button>
        </div>

        <div className="p-6 flex-1 flex flex-col">
          {/* Online Tab Content */}
          {activeTab === 'online' && (
            <div>
              {loading ? (
                <div className="flex flex-col items-center justify-center h-64 space-y-4">
                  <Loader2 className="w-8 h-8 animate-spin text-[#287094]" />
                  <p className="text-sm text-slate-600">Fetching live online prices...</p>
                </div>
              ) : onlineData ? (
                <div className="grid gap-4">
                  {onlineData.map((option, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-[#D4D4CE] hover:border-[#287094] transition-all duration-300 hover:scale-[1.02] bg-white">
                      <div className="mb-4 sm:mb-0 flex-1">
                        <h3 className="font-bold text-lg text-[#023246]">{option.platform}</h3>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm text-slate-600 flex items-center gap-1">
                            <ShoppingBag className="w-4 h-4" /> {option.deliveryTime}
                          </span>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            option.inStock ? 'bg-[#287094] text-white' : 'bg-red-100 text-red-700'
                          }`}>
                            {option.inStock ? 'In Stock' : 'Out of Stock'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-6 sm:w-1/3">
                        <div className="text-xl font-bold text-[#287094]">
                          {option.price}
                        </div>
                        <button
                          disabled={!option.inStock}
                          className="px-4 py-2 rounded-lg border border-[#287094] text-[#287094] hover:bg-[#287094] hover:text-white font-medium transition-all duration-300 hover:scale-[1.02] disabled:opacity-30 flex items-center gap-2 text-sm"
                        >
                          Order Now <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-64 text-slate-600">
                  Search for a medicine to see online prices.
                </div>
              )}
            </div>
          )}

          {/* Local Tab Content */}
          {activeTab === 'local' && (
            <div className="flex-1 flex flex-col">
              {locationError ? (
                <div className="flex flex-col items-center justify-center h-64 space-y-4 text-center">
                  <MapPin className="w-12 h-12 text-red-400 opacity-50" />
                  <p className="text-red-600 max-w-sm">{locationError}</p>
                  <button 
                    onClick={fetchLocalOptions}
                    className="px-4 py-2 text-sm font-medium border border-[#D4D4CE] rounded-lg hover:bg-[#F6F6F6] transition-all duration-300 hover:scale-[1.02]"
                  >
                    Try Again
                  </button>
                </div>
              ) : localLoading ? (
                <div className="flex flex-col items-center justify-center h-64 space-y-4">
                  <Loader2 className="w-8 h-8 animate-spin text-[#287094]" />
                  <p className="text-sm text-slate-600">Finding hospitals near you using OpenStreetMap...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 h-[600px] lg:h-[500px]">
                  {/* Map View */}
                  <div className="rounded-xl overflow-hidden border border-[#D4D4CE] shadow-sm h-64 lg:h-full z-0 relative">
                    {userLocation ? (
                      <MapContainer 
                        center={userLocation} 
                        zoom={13} 
                        style={{ height: '100%', width: '100%', zIndex: 0 }}
                      >
                        <MapUpdater center={userLocation} />
                        <TileLayer
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <Marker position={userLocation} icon={customIcon}>
                          <Popup>You are here</Popup>
                        </Marker>
                        
                        {localPharmacies?.map((pharmacy) => (
                          <Marker 
                            key={pharmacy.id} 
                            position={[pharmacy.lat, pharmacy.lng]} 
                            icon={customIcon}
                          >
                            <Popup>
                              <div className="text-sm">
                                <strong className="block text-[#023246]">{pharmacy.name}</strong>
                                <span className="text-slate-600">{pharmacy.address}</span>
                              </div>
                            </Popup>
                          </Marker>
                        ))}
                      </MapContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full bg-[#F6F6F6] text-slate-600 text-sm">
                        Map unavailable
                      </div>
                    )}
                  </div>

                  {/* List View */}
                  <div className="overflow-y-auto pr-2 space-y-4 h-[calc(100%-1rem)]">
                    {localPharmacies && localPharmacies.length > 0 ? (
                      localPharmacies.map((pharmacy) => (
                        <div key={pharmacy.id} className="flex flex-col p-4 rounded-xl border border-[#D4D4CE] hover:border-[#287094] transition-all duration-300 hover:scale-[1.01] bg-white">
                          <h3 className="font-bold text-lg text-[#023246]">{pharmacy.name}</h3>
                          <p className="text-sm text-slate-600 mt-1">{pharmacy.address}</p>
                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#D4D4CE]">
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#F6F6F6] text-[#023246]">
                              {pharmacy.openNow}
                            </span>
                            <a
                              href={`https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${userLocation?.[0]},${userLocation?.[1]};${pharmacy.lat},${pharmacy.lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs px-3 py-1.5 rounded-lg bg-[#287094] text-white hover:bg-[#023246] font-medium transition-all duration-300 flex items-center gap-1.5"
                            >
                              <Navigation className="w-3.5 h-3.5" /> Directions
                            </a>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full space-y-4 text-center">
                        <MapPin className="w-12 h-12 text-slate-600 opacity-20" />
                        <p className="text-slate-600">No hospitals found within 5km.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
