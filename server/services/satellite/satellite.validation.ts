export interface CoordinateInput {
  latitude: number;
  longitude: number;
}

export function validateCoordinates(lat: any, lon: any): { valid: boolean; error?: string; coords?: CoordinateInput } {
  const latitude = typeof lat === 'number' ? lat : parseFloat(lat);
  const longitude = typeof lon === 'number' ? lon : parseFloat(lon);

  if (isNaN(latitude) || !isFinite(latitude)) {
    return { valid: false, error: 'Latitude must be a valid finite number between -90 and 90' };
  }

  if (isNaN(longitude) || !isFinite(longitude)) {
    return { valid: false, error: 'Longitude must be a valid finite number between -180 and 180' };
  }

  if (latitude < -90 || latitude > 90) {
    return { valid: false, error: `Latitude ${latitude} is out of allowable range [-90, 90]` };
  }

  if (longitude < -180 || longitude > 180) {
    return { valid: false, error: `Longitude ${longitude} is out of allowable range [-180, 180]` };
  }

  // Round to 4 decimal places (precision ~11m)
  return {
    valid: true,
    coords: {
      latitude: Math.round(latitude * 10000) / 10000,
      longitude: Math.round(longitude * 10000) / 10000
    }
  };
}

export function validateDateString(dateStr?: string): { valid: boolean; formattedDate: string } {
  if (!dateStr) {
    const today = new Date().toISOString().split('T')[0];
    return { valid: true, formattedDate: today };
  }

  const d = new Date(dateStr);
  if (isNaN(d.getTime())) {
    const today = new Date().toISOString().split('T')[0];
    return { valid: false, formattedDate: today };
  }

  return { valid: true, formattedDate: d.toISOString().split('T')[0] };
}

export function validateProductCode(productCode: string, allowedCodes: string[]): boolean {
  if (!productCode || typeof productCode !== 'string') return false;
  return allowedCodes.includes(productCode);
}
