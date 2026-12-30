// Selectable cities for a user's location. `lat`/`lng` here are only used
// client-side to find the nearest city to a GPS reading — they are never
// sent to the backend or stored; only the city name is persisted.
export const PAKISTAN_CITIES = [
  { id: 'karachi', name: 'Karachi', lat: 24.8607, lng: 67.0011 },
  { id: 'lahore', name: 'Lahore', lat: 31.5497, lng: 74.3436 },
  { id: 'islamabad', name: 'Islamabad', lat: 33.6844, lng: 73.0479 },
  { id: 'rawalpindi', name: 'Rawalpindi', lat: 33.5651, lng: 73.0169 },
  { id: 'faisalabad', name: 'Faisalabad', lat: 31.4504, lng: 73.135 },
  { id: 'multan', name: 'Multan', lat: 30.1575, lng: 71.5249 },
  { id: 'peshawar', name: 'Peshawar', lat: 34.0151, lng: 71.5249 },
  { id: 'quetta', name: 'Quetta', lat: 30.1798, lng: 66.975 },
  { id: 'sialkot', name: 'Sialkot', lat: 32.4945, lng: 74.5229 },
  { id: 'gujranwala', name: 'Gujranwala', lat: 32.1877, lng: 74.1945 },
  { id: 'hyderabad', name: 'Hyderabad', lat: 25.396, lng: 68.3578 },
  { id: 'sargodha', name: 'Sargodha', lat: 32.0836, lng: 72.6711 },
  { id: 'bahawalpur', name: 'Bahawalpur', lat: 29.3956, lng: 71.6836 },
  { id: 'sukkur', name: 'Sukkur', lat: 27.7052, lng: 68.8574 },
  { id: 'larkana', name: 'Larkana', lat: 27.559, lng: 68.2123 },
  { id: 'sheikhupura', name: 'Sheikhupura', lat: 31.7167, lng: 73.985 },
  { id: 'mardan', name: 'Mardan', lat: 34.1989, lng: 72.0403 },
  { id: 'abbottabad', name: 'Abbottabad', lat: 34.1463, lng: 73.2116 },
  { id: 'sahiwal', name: 'Sahiwal', lat: 30.6682, lng: 73.1114 },
  { id: 'gujrat', name: 'Gujrat', lat: 32.574, lng: 74.0789 },
]
