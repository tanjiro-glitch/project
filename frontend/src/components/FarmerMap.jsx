import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';

// Custom Map Marker Icon for Agricultural Farms
const farmIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const FARMS = [
  {
    id: 2,
    farmer_name: 'Ramesh Patil',
    farm_name: 'Sahyadri Agro Farms',
    village: 'Lasalgaon, Nashik',
    state: 'Maharashtra',
    coords: [20.1472, 74.2263],
    specialty: 'Nashik Red Onions & Desi Tomatoes',
    trustScore: 4.9
  },
  {
    id: 3,
    farmer_name: 'Sardar Gurpreet Singh',
    farm_name: 'Golden Wheat Organics',
    village: 'Samrala, Ludhiana',
    state: 'Punjab',
    coords: [30.8358, 76.1914],
    specialty: 'Organic MP Sharbati Wheat & Kachi Ghani Mustard',
    trustScore: 4.8
  },
  {
    id: 4,
    farmer_name: 'Anita Devi',
    farm_name: 'Pahar Fresh Cooperative',
    village: 'Haldwani, Nainital',
    state: 'Uttarakhand',
    coords: [29.2183, 79.5130],
    specialty: 'Himalayan Rajma & Single-Clove Garlic',
    trustScore: 4.95
  },
  {
    id: 5,
    farmer_name: 'Vijay Kumar Gowda',
    farm_name: 'Kaveri Green Acres',
    village: 'Devanahalli, Bengaluru',
    state: 'Karnataka',
    coords: [13.2483, 77.7126],
    specialty: 'Sweet Corn Cobs & Green Capsicum',
    trustScore: 4.7
  }
];

export default function FarmerMap() {
  return (
    <div className="bg-white rounded-2xl border border-cream-300 p-4 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-extrabold text-forest-900">
            Interactive Farm Origin Map
          </h3>
          <p className="text-xs text-slate-500">
            Geographic verification: Explore certified farms and trace your food origin directly to source fields.
          </p>
        </div>
        <span className="hidden sm:inline-block bg-leaf-100 text-forest-800 text-xs font-bold px-2.5 py-1 rounded-full">
          4 Active Farm Clusters
        </span>
      </div>

      <div className="h-[360px] w-full rounded-xl overflow-hidden border border-cream-300 relative z-0">
        <MapContainer
          center={[22.5937, 78.9629]} // Geographic center of India
          zoom={5}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {FARMS.map((farm) => (
            <Marker key={farm.id} position={farm.coords} icon={farmIcon}>
              <Popup>
                <div className="p-1 space-y-1 text-xs">
                  <h4 className="font-extrabold text-forest-900 text-sm">{farm.farm_name}</h4>
                  <p className="text-slate-600 font-medium">{farm.farmer_name} • {farm.village}</p>
                  <p className="text-leaf-600 font-semibold">{farm.specialty}</p>
                  <div className="pt-1 flex items-center justify-between">
                    <span className="text-amber-600 font-bold">★ {farm.trustScore} Trust Score</span>
                    <Link
                      to={`/marketplace?search=${encodeURIComponent(farm.farmer_name)}`}
                      className="text-forest-700 font-bold underline"
                    >
                      View Crops →
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
