export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Andaman and Nicobar Islands',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export function normalizeIndianMobile(value) {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
}

export function normalizeDeliveryAddress(address = {}) {
  return {
    fullName: String(address.fullName || '').trim(),
    phone: normalizeIndianMobile(address.phone || address.customerPhone),
    houseBuilding: String(address.houseBuilding || address.line1 || '').trim(),
    houseNumber: String(address.houseNumber || '').trim(),
    streetLocality: String(address.streetLocality || address.line2 || '').trim(),
    postOffice: String(address.postOffice || '').trim(),
    district: String(address.district || address.city || '').trim(),
    state: String(address.state || '').trim(),
    pincode: String(address.pincode || '').trim(),
    landmark: String(address.landmark || '').trim(),
  };
}

export function validateDeliveryAddress(address) {
  const normalized = normalizeDeliveryAddress(address);
  if (!normalized.fullName) return 'Full name is required.';
  if (!/^[6-9]\d{9}$/.test(normalized.phone)) {
    return 'Enter a valid 10-digit Indian mobile number.';
  }
  if (!normalized.houseBuilding) return 'House / building name is required.';
  if (!normalized.streetLocality) return 'Street / locality is required.';
  if (!normalized.postOffice) return 'Post Office is required.';
  if (!normalized.district) return 'District is required.';
  if (!normalized.state) return 'State is required.';
  if (!/^[1-9]\d{5}$/.test(normalized.pincode)) {
    return 'Enter a valid 6-digit Indian PIN code.';
  }
  return null;
}

export function formatDeliveryAddressLines(address) {
  if (!address) return [];
  const firstLine =
    [address.houseNumber, address.houseBuilding].filter(Boolean).join(', ') ||
    address.line1 ||
    '';
  const lines = [
    firstLine,
    address.streetLocality || address.line2 || '',
    address.postOffice || '',
    [address.district || address.city, address.state, address.pincode]
      .filter(Boolean)
      .join(', '),
    address.landmark ? `Landmark: ${address.landmark}` : '',
  ];
  return lines.filter(Boolean);
}
