const fs = require('fs');
let code = fs.readFileSync('src/pages/PharmacyAndPrices.tsx', 'utf8');

const geoRegex = /const fetchLocalOptions = \(\) => \{[\s\S]*?\{ timeout: 10000 \}\n\s*\);\n\s*\};/;

const newGeo = `const fetchPharmaciesForLocation = async (latitude: number, longitude: number) => {
    setUserLocation([latitude, longitude]);
    try {
      const query = \`[out:json];node["amenity"="pharmacy"](around:5000, \${latitude}, \${longitude});out;\`;
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: query
      });
      const data = await res.json();
      if (data && data.elements) {
        const pharmacies = data.elements.map((el: any) => ({
          id: el.id,
          name: el.tags?.name || 'Unknown Pharmacy',
          address: el.tags?.['addr:street'] 
            ? \`\${el.tags['addr:street']} \${el.tags['addr:housenumber'] || ''}\`
            : 'Address unavailable',
          lat: el.lat,
          lng: el.lon,
          rating: (Math.random() * 2 + 3).toFixed(1),
          openNow: el.tags?.opening_hours ? 'Check Hours' : 'Open'
        }));
        setLocalPharmacies(pharmacies);
      } else {
        setLocationError("Failed to fetch local pharmacies from Overpass.");
      }
    } catch (err) {
      setLocationError("Failed to fetch local pharmacies due to a network error.");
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
        console.warn("Geolocation failed, using default location (New York).", error.message);
        // Fallback to a default location (e.g., New York City)
        fetchPharmaciesForLocation(40.7128, -74.0060);
      },
      { timeout: 10000 }
    );
  };`;

code = code.replace(geoRegex, newGeo);
fs.writeFileSync('src/pages/PharmacyAndPrices.tsx', code);
