export const BUSINESS_TYPES = [
  'Barber Shop',
  'Restaurant',
  'Dentist',
  'Gym',
  'Cafe',
  'Bakery',
  'Plumber',
  'Electrician',
  'Doctor/Clinic',
  'Salon',
  'Pizza Place',
  'Hotel',
  'Car Repair',
  'Real Estate',
] as const;

export const COUNTRIES: Record<string, string[]> = {
  'USA': [
    'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix',
    'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose',
    'Austin', 'Jacksonville', 'Fort Worth', 'San Francisco', 'Seattle',
    'Denver', 'Washington DC', 'Boston', 'Miami', 'Atlanta',
  ],
  'UK': [
    'London', 'Manchester', 'Birmingham', 'Leeds', 'Glasgow',
    'Liverpool', 'Newcastle', 'Sheffield', 'Bristol', 'Edinburgh',
    'Leicester', 'Nottingham', 'Southampton', 'Brighton', 'Belfast',
  ],
  'Canada': [
    'Toronto', 'Montreal', 'Vancouver', 'Calgary', 'Edmonton',
    'Ottawa', 'Winnipeg', 'Quebec City',
  ],
  'Australia': [
    'Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide',
    'Gold Coast', 'Canberra',
  ],
  'UAE': ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah'],
  'Saudi Arabia': ['Riyadh', 'Jeddah', 'Mecca', 'Medina', 'Dammam'],
  'Germany': ['Berlin', 'Hamburg', 'Munich', 'Cologne', 'Frankfurt', 'Stuttgart', 'Dusseldorf'],
  'France': ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Nantes'],
  'Italy': ['Rome', 'Milan', 'Naples', 'Turin', 'Florence', 'Bologna'],
  'Spain': ['Madrid', 'Barcelona', 'Valencia', 'Seville', 'Bilbao'],
  'Netherlands': ['Amsterdam', 'Rotterdam', 'The Hague', 'Utrecht'],
  'Switzerland': ['Zurich', 'Geneva', 'Basel', 'Bern'],
  'Sweden': ['Stockholm', 'Gothenburg', 'Malmo'],
  'Norway': ['Oslo', 'Bergen', 'Trondheim'],
  'Denmark': ['Copenhagen', 'Aarhus', 'Odense'],
  'Finland': ['Helsinki', 'Espoo', 'Tampere'],
  'Ireland': ['Dublin', 'Cork', 'Limerick'],
  'Belgium': ['Brussels', 'Antwerp', 'Ghent'],
  'Austria': ['Vienna', 'Graz', 'Linz'],
  'Japan': ['Tokyo', 'Osaka', 'Yokohama', 'Nagoya', 'Sapporo', 'Fukuoka'],
  'South Korea': ['Seoul', 'Busan', 'Incheon', 'Daegu'],
  'Singapore': ['Singapore'],
  'New Zealand': ['Auckland', 'Wellington', 'Christchurch'],
};

export const COUNTRIES_LIST = Object.keys(COUNTRIES);
