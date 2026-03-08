/**
 * Location Detection Utility
 * Provides accurate geolocation and reverse geocoding with smart fallback logic
 */

import { Coordinates } from '../types';

export interface LocationResult {
  coordinates: Coordinates;
  displayName: string;
  fullAddress?: string;
}

export interface NominatimAddress {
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

export interface NominatimResponse {
  address?: NominatimAddress;
  display_name?: string;
}

/**
 * Cache for location data to avoid repeated requests
 */
interface LocationCache {
  timestamp: number;
  location: LocationResult;
}

let cachedLocation: LocationCache | null = null;
const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Get cached location if available and not expired
 */
export function getCachedLocation(): LocationResult | null {
  if (!cachedLocation) return null;

  const now = Date.now();
  const elapsed = now - cachedLocation.timestamp;

  if (elapsed > CACHE_DURATION_MS) {
    cachedLocation = null;
    return null;
  }

  return cachedLocation.location;
}

/**
 * Clear the location cache
 */
export function clearLocationCache(): void {
  cachedLocation = null;
}

/**
 * Smart fallback logic to extract the most precise locality name
 */
export function extractLocalityName(address: NominatimAddress): string {
  // Priority order: locality → suburb → neighbourhood → quarter → city_district
  const locality =
    address.locality ||
    address.suburb ||
    address.neighbourhood ||
    address.quarter ||
    address.city_district;

  return locality || '';
}

/**
 * Extract city name with fallback logic
 */
export function extractCityName(address: NominatimAddress): string {
  return address.city || address.town || address.village || address.county || '';
}

/**
 * Format display name with smart fallback logic
 * Examples:
 * - "Perundurai Road, Erode"
 * - "Thindal, Erode"
 * - "Surampatti, Erode"
 */
export function formatLocationDisplay(address: NominatimAddress): string {
  const locality = extractLocalityName(address);
  const city = extractCityName(address);
  const road = address.road;

  // If we have road and locality, prefer road
  if (road && locality && city) {
    return `${road}, ${city}`;
  }

  // If we have locality and city
  if (locality && city) {
    return `${locality}, ${city}`;
  }

  // If we only have city
  if (city) {
    return city;
  }

  // If we only have locality
  if (locality) {
    return locality;
  }

  // Last resort fallback
  return 'Location detected';
}

/**
 * Reverse geocode coordinates to human-readable address
 */
export async function reverseGeocode(coordinates: Coordinates): Promise<string> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coordinates.latitude}&lon=${coordinates.longitude}&addressdetails=1`
    );

    if (!response.ok) {
      throw new Error('Reverse geocoding failed');
    }

    const result = (await response.json()) as NominatimResponse;

    if (!result.address) {
      throw new Error('No address data returned');
    }

    return formatLocationDisplay(result.address);
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    // Fallback to coordinates
    return `Lat ${coordinates.latitude.toFixed(3)}, Lng ${coordinates.longitude.toFixed(3)}`;
  }
}

/**
 * Get current user location with high accuracy
 */
export function getCurrentLocation(): Promise<LocationResult> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported by this browser'));
      return;
    }

    // Check cache first
    const cached = getCachedLocation();
    if (cached) {
      resolve(cached);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coordinates: Coordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        try {
          const displayName = await reverseGeocode(coordinates);

          const result: LocationResult = {
            coordinates,
            displayName,
          };

          // Cache the result
          cachedLocation = {
            timestamp: Date.now(),
            location: result,
          };

          resolve(result);
        } catch (error) {
          // Even if reverse geocoding fails, return coordinates
          const result: LocationResult = {
            coordinates,
            displayName: `Lat ${coordinates.latitude.toFixed(3)}, Lng ${coordinates.longitude.toFixed(3)}`,
          };

          cachedLocation = {
            timestamp: Date.now(),
            location: result,
          };

          resolve(result);
        }
      },
      (error) => {
        let message = 'Location permission denied';

        if (error.code === error.PERMISSION_DENIED) {
          message = 'Location permission denied';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = 'Location information unavailable';
        } else if (error.code === error.TIMEOUT) {
          message = 'Location request timed out';
        }

        reject(new Error(message));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0, // Don't use cached position from browser
      }
    );
  });
}

/**
 * Check if location permission was denied
 */
export async function checkLocationPermission(): Promise<'granted' | 'denied' | 'prompt'> {
  if (!navigator.permissions) {
    return 'prompt';
  }

  try {
    const result = await navigator.permissions.query({ name: 'geolocation' });
    return result.state;
  } catch {
    return 'prompt';
  }
}
