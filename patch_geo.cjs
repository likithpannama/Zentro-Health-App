const fs = require('fs');
let code = fs.readFileSync('src/pages/PharmacyAndPrices.tsx', 'utf8');

const geoRegex = /\(error\) => \{\n\s*console\.error\("Geolocation error:", error\);\n\s*let errorMessage = "Unable to retrieve your location\.";\n\s*if \(error\.code === error\.PERMISSION_DENIED\) \{\n\s*errorMessage = "Location access was denied\. Please allow location permissions in your browser\.";\n\s*\} else if \(error\.code === error\.POSITION_UNAVAILABLE\) \{\n\s*errorMessage = "Location information is unavailable\.";\n\s*\} else if \(error\.code === error\.TIMEOUT\) \{\n\s*errorMessage = "The request to get user location timed out\.";\n\s*\}/;

const newGeo = `(error) => {
        console.error("Geolocation error:", error);
        let errorMessage = "Unable to retrieve your location.";
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage = "Location access was denied. Please allow location permissions in your browser, or open the app in a new tab.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMessage = "Location information is unavailable. You may need to open the app in a new tab.";
        } else if (error.code === error.TIMEOUT) {
          errorMessage = "The request to get user location timed out.";
        }`;

code = code.replace(geoRegex, newGeo);
fs.writeFileSync('src/pages/PharmacyAndPrices.tsx', code);
