# Location Utility API Reference

## Quick Usage Guide

### Import
```typescript
import { 
  getCurrentLocation, 
  reverseGeocode,
  getCachedLocation,
  clearLocationCache,
  checkLocationPermission,
  formatLocationDisplay,
  extractLocalityName,
  extractCityName
} from './utils/location';
```

---

## Core Functions

### `getCurrentLocation()`
Get the user's current location with automatic caching.

**Signature:**
```typescript
function getCurrentLocation(): Promise<LocationResult>
```

**Returns:**
```typescript
interface LocationResult {
  coordinates: Coordinates;      // { latitude: number, longitude: number }
  displayName: string;           // "Surampatti, Erode"
  fullAddress?: string;          // Optional full address
}
```

**Example:**
```typescript
const location = await getCurrentLocation();
console.log(location.displayName);     // "Surampatti, Erode"
console.log(location.coordinates);     // { latitude: 11.34, longitude: 77.72 }
```

**Errors:**
- `"Geolocation not supported by this browser"`
- `"Location permission denied"`
- `"Location information unavailable"`
- `"Location request timed out"`

---

### `reverseGeocode()`
Convert coordinates to human-readable address.

**Signature:**
```typescript
function reverseGeocode(coordinates: Coordinates): Promise<string>
```

**Parameters:**
```typescript
coordinates: {
  latitude: number;
  longitude: number;
}
```

**Returns:** `Promise<string>` - Formatted location name

**Example:**
```typescript
const location = await reverseGeocode({ 
  latitude: 11.3419, 
  longitude: 77.7172 
});
console.log(location); // "Surampatti, Erode"
```

---

### `getCachedLocation()`
Retrieve cached location if available and not expired.

**Signature:**
```typescript
function getCachedLocation(): LocationResult | null
```

**Returns:** `LocationResult | null`

**Example:**
```typescript
const cached = getCachedLocation();
if (cached) {
  console.log('Using cache:', cached.displayName);
} else {
  console.log('Cache miss or expired');
}
```

**Cache Duration:** 5 minutes

---

### `clearLocationCache()`
Manually clear the location cache.

**Signature:**
```typescript
function clearLocationCache(): void
```

**Example:**
```typescript
clearLocationCache();
console.log('Cache cleared');
```

---

### `checkLocationPermission()`
Check the current location permission status.

**Signature:**
```typescript
function checkLocationPermission(): Promise<'granted' | 'denied' | 'prompt'>
```

**Returns:**
- `'granted'` - User has allowed location access
- `'denied'` - User has blocked location access
- `'prompt'` - Browser will ask for permission

**Example:**
```typescript
const status = await checkLocationPermission();
if (status === 'denied') {
  alert('Please enable location in browser settings');
}
```

---

### `formatLocationDisplay()`
Format Nominatim address into display string.

**Signature:**
```typescript
function formatLocationDisplay(address: NominatimAddress): string
```

**Priority Logic:**
1. Road + City → `"Perundurai Road, Erode"`
2. Locality + City → `"Surampatti, Erode"`
3. City only → `"Erode"`
4. Locality only → `"Surampatti"`
5. Fallback → `"Location detected"`

**Example:**
```typescript
const address = {
  road: "Perundurai Road",
  suburb: "Surampatti",
  city: "Erode"
};
const display = formatLocationDisplay(address);
console.log(display); // "Perundurai Road, Erode"
```

---

### `extractLocalityName()`
Extract the most specific locality from address.

**Signature:**
```typescript
function extractLocalityName(address: NominatimAddress): string
```

**Priority Order:**
1. `locality`
2. `suburb`
3. `neighbourhood`
4. `quarter`
5. `city_district`

**Example:**
```typescript
const address = {
  suburb: "Surampatti",
  city: "Erode"
};
const locality = extractLocalityName(address);
console.log(locality); // "Surampatti"
```

---

### `extractCityName()`
Extract the city name from address.

**Signature:**
```typescript
function extractCityName(address: NominatimAddress): string
```

**Priority Order:**
1. `city`
2. `town`
3. `village`
4. `county`

**Example:**
```typescript
const address = {
  town: "Erode",
  county: "Erode District"
};
const city = extractCityName(address);
console.log(city); // "Erode"
```

---

## Type Definitions

### `LocationResult`
```typescript
interface LocationResult {
  coordinates: Coordinates;
  displayName: string;
  fullAddress?: string;
}
```

### `Coordinates`
```typescript
interface Coordinates {
  latitude: number;
  longitude: number;
}
```

### `NominatimAddress`
```typescript
interface NominatimAddress {
  road?: string;
  house_number?: string;
  locality?: string;
  suburb?: string;
  neighbourhood?: string;
  quarter?: string;
  city_district?: string;
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  state?: string;
  postcode?: string;
  country?: string;
}
```

### `NominatimResponse`
```typescript
interface NominatimResponse {
  address?: NominatimAddress;
  display_name?: string;
}
```

---

## Usage Patterns

### Pattern 1: Simple Location Display
```typescript
const showLocation = async () => {
  try {
    const location = await getCurrentLocation();
    document.getElementById('location').textContent = location.displayName;
  } catch (error) {
    document.getElementById('location').textContent = 'Location unavailable';
  }
};
```

### Pattern 2: With Loading State
```typescript
const [isLoading, setIsLoading] = useState(false);
const [location, setLocation] = useState('');

const loadLocation = async () => {
  setIsLoading(true);
  try {
    const result = await getCurrentLocation();
    setLocation(result.displayName);
  } catch (error) {
    setLocation('Location unavailable');
  } finally {
    setIsLoading(false);
  }
};
```

### Pattern 3: With Manual Refresh
```typescript
const handleRefresh = () => {
  clearLocationCache();        // Clear cache
  loadLocation();              // Fetch new location
};
```

### Pattern 4: Check Permission First
```typescript
const initLocation = async () => {
  const permission = await checkLocationPermission();
  
  if (permission === 'denied') {
    showEnableLocationButton();
    return;
  }
  
  const location = await getCurrentLocation();
  displayLocation(location);
};
```

### Pattern 5: Use Cache When Available
```typescript
const getLocation = async () => {
  // Try cache first
  const cached = getCachedLocation();
  if (cached) {
    return cached;
  }
  
  // Fetch new if cache miss
  return await getCurrentLocation();
};
```

---

## Configuration

### Geolocation Options
```typescript
{
  enableHighAccuracy: true,    // Use GPS if available
  timeout: 10000,              // 10 second timeout
  maximumAge: 0                // Don't use browser cache
}
```

### Cache Duration
```typescript
const CACHE_DURATION_MS = 5 * 60 * 1000;  // 5 minutes
```

To modify, edit `src/utils/location.ts`:
```typescript
const CACHE_DURATION_MS = 10 * 60 * 1000;  // Change to 10 minutes
```

---

## Error Handling

### Common Errors

#### 1. Permission Denied
```typescript
try {
  await getCurrentLocation();
} catch (error) {
  if (error.message === 'Location permission denied') {
    // Show "Enable Location" button
  }
}
```

#### 2. Timeout
```typescript
try {
  await getCurrentLocation();
} catch (error) {
  if (error.message === 'Location request timed out') {
    // Retry or show message
  }
}
```

#### 3. Position Unavailable
```typescript
try {
  await getCurrentLocation();
} catch (error) {
  if (error.message === 'Location information unavailable') {
    // GPS signal lost, ask user to move outdoors
  }
}
```

#### 4. Reverse Geocoding Failed
```typescript
// Automatically falls back to coordinates
// Returns: "Lat 11.342, Lng 77.717"
```

---

## Best Practices

### ✅ Do:
- Use `getCachedLocation()` before calling `getCurrentLocation()`
- Show loading indicators during location detection
- Provide manual refresh option
- Handle all error cases with user-friendly messages
- Clear cache when user manually refreshes

### ❌ Don't:
- Call `getCurrentLocation()` repeatedly without checking cache
- Ignore error handling
- Assume location is always available
- Store location data without user consent
- Use outdated coordinates for distance calculations

---

## Testing

### Test Location Detection
```typescript
// Test in browser console
import { getCurrentLocation } from './utils/location';

getCurrentLocation()
  .then(loc => console.log('✅ Success:', loc))
  .catch(err => console.log('❌ Error:', err.message));
```

### Test Cache
```typescript
// First call (fetches from API)
const loc1 = await getCurrentLocation();
console.log('First call:', performance.now());

// Second call (uses cache)
const loc2 = await getCurrentLocation();
console.log('Second call (cached):', performance.now());
```

### Test Permission
```typescript
const permission = await checkLocationPermission();
console.log('Permission status:', permission);
```

---

## Performance Tips

1. **Use cache**: Always check `getCachedLocation()` first
2. **Throttle calls**: Don't call more than once per 5 minutes
3. **Timeout handling**: 10 seconds is reasonable for mobile networks
4. **Lazy load**: Only detect location when needed (e.g., on specific tabs)

---

## Browser Compatibility

| Browser | Version | Support |
|---------|---------|---------|
| Chrome | 5+ | ✅ Full |
| Firefox | 3.5+ | ✅ Full |
| Safari | 5+ | ✅ Full |
| Edge | 12+ | ✅ Full |
| IE | 9+ | ⚠️ Partial |

**Note:** HTTPS required in production for geolocation API.

---

## API Rate Limits

**OpenStreetMap Nominatim:**
- Limit: 1 request per second
- Mitigation: 5-minute cache
- Alternative: Self-hosted Nominatim instance

**Recommendation for Production:**
Consider using:
- Google Maps Geocoding API (paid)
- Mapbox Geocoding API (paid)
- Self-hosted Nominatim (free, unlimited)

---

## Debugging

### Enable Debug Logs
```typescript
// Add to getCurrentLocation() function
console.log('📍 Requesting location...');
navigator.geolocation.getCurrentPosition(
  (position) => {
    console.log('✅ Position:', position.coords);
    // ...
  },
  (error) => {
    console.error('❌ Error:', error);
    // ...
  }
);
```

### Check Browser Support
```typescript
if (!navigator.geolocation) {
  console.error('Geolocation not supported');
}
```

### Inspect Nominatim Response
```typescript
const response = await fetch(nominatimURL);
const data = await response.json();
console.log('Nominatim response:', data);
```

---

## Examples from Implementation

### App.tsx Usage
```typescript
const detectLocation = async (): Promise<void> => {
  setIsLoadingLocation(true);
  setLocationError(null);

  try {
    const result = await getCurrentLocation();
    setUserCoordinates(result.coordinates);
    setCurrentLocation(result.displayName);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Location unavailable';
    setLocationError(message);
    setCurrentLocation('Location unavailable');
  } finally {
    setIsLoadingLocation(false);
  }
};
```

### HomeDashboard.tsx Usage
```typescript
{locationError ? (
  <div className="location-error-container">
    <div className="location-chip error">
      <MapPinOff size={15} />
      <span>{locationError}</span>
    </div>
    <button onClick={onEnableLocation}>
      Enable Location
    </button>
  </div>
) : (
  <div className="location-chip success">
    <MapPin size={15} />
    <span>📍 {currentLocation}</span>
  </div>
)}
```

---

## Support

For issues or questions:
1. Check browser console for error messages
2. Verify HTTPS is enabled (required for geolocation)
3. Test with different browsers
4. Check Nominatim API status
5. Review error handling in implementation

---

**Version:** 1.0.0  
**Last Updated:** 2026-03-08  
**Maintained by:** Frontend Team
