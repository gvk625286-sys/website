import crypto from 'node:crypto';
import { getDb } from './db';
import { hashPassword } from './auth';

export function ensureSeeded(): void {
  const db = getDb();
  const existing = db.prepare('SELECT COUNT(*) AS count FROM properties').get();
  if (Number(existing?.count || 0) > 0) return;

  seedDatabase();
}

export function seedDatabase(): void {
  const db = getDb();

  // Clear only if explicitly re-running seed on empty users table
  const userCount = Number(db.prepare('SELECT COUNT(*) AS count FROM users').get()?.count || 0);
  if (userCount > 0) {
    const propCount = Number(db.prepare('SELECT COUNT(*) AS count FROM properties').get()?.count || 0);
    if (propCount > 0) return;
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    const users = [
      {
        id: 'u-admin-1',
        email: 'admin@hive.realestate',
        password: hashPassword('HiveAdmin2026!'),
        role: 'admin',
        full_name: 'Victoria Sterling',
        phone: '+1 (310) 555-0100',
        whatsapp: '+13105550100',
        city: 'Beverly Hills',
        company: 'HIVE Global HQ',
        bio: 'Chief Platform Administrator overseeing listing quality, verification, and partner brokerages at HIVE.',
        avatar_url: '',
      },
      {
        id: 'u-agent-1',
        email: 'elena@hive.realestate',
        password: hashPassword('HiveAgent2026!'),
        role: 'agent',
        full_name: 'Elena Vance',
        phone: '+1 (310) 555-0142',
        whatsapp: '+13105550142',
        city: 'Beverly Hills',
        company: 'HIVE Premier Estates',
        bio: 'Top-producing architectural specialist representing hillside villas, coastal estates, and modern residences across Greater Los Angeles.',
        avatar_url: '',
      },
      {
        id: 'u-agent-2',
        email: 'marcus@hive.realestate',
        password: hashPassword('HiveAgent2026!'),
        role: 'agent',
        full_name: 'Marcus Chen',
        phone: '+1 (212) 555-0188',
        whatsapp: '+12125550188',
        city: 'Manhattan',
        company: 'HIVE Skyline Advisory',
        bio: 'Commercial and ultra-prime penthouse advisor specializing in trophy office assets, full-floor residences, and investor portfolios.',
        avatar_url: '',
      },
      {
        id: 'u-agent-3',
        email: 'sofia@hive.realestate',
        password: hashPassword('HiveAgent2026!'),
        role: 'agent',
        full_name: 'Sofia Alvarez',
        phone: '+1 (305) 555-0164',
        whatsapp: '+13055550164',
        city: 'Miami Beach',
        company: 'HIVE Coastal Group',
        bio: 'Waterfront homes, boutique luxury condos, and high-yield vacation properties across South Florida and Austin.',
        avatar_url: '',
      },
      {
        id: 'u-seller-1',
        email: 'david@hive.realestate',
        password: hashPassword('HiveSeller2026!'),
        role: 'seller',
        full_name: 'David Brooks',
        phone: '+1 (512) 555-0191',
        whatsapp: '+15125550191',
        city: 'Austin',
        company: 'Brooks Architectural Holdings',
        bio: 'Private residential developer and property owner curating sustainable sandstone homes and premier land holdings.',
        avatar_url: '',
      },
      {
        id: 'u-buyer-1',
        email: 'aria@hive.realestate',
        password: hashPassword('HiveBuyer2026!'),
        role: 'buyer',
        full_name: 'Aria Kapoor',
        phone: '+1 (415) 555-0123',
        whatsapp: '+14155550123',
        city: 'San Francisco',
        company: 'Independent Investor',
        bio: 'Design-focused homebuyer looking for sunlit modern living spaces near top schools and transit.',
        avatar_url: '',
      },
    ];

    const insertUser = db.prepare(
      `INSERT OR IGNORE INTO users (id, email, password_hash, role, email_verified, is_active)
       VALUES (?, ?, ?, ?, 1, 1)`
    );
    const insertProfile = db.prepare(
      `INSERT OR IGNORE INTO profiles (user_id, full_name, phone, whatsapp, avatar_url, bio, city, company)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const u of users) {
      insertUser.run(u.id, u.email, u.password, u.role);
      insertProfile.run(u.id, u.full_name, u.phone, u.whatsapp, u.avatar_url, u.bio, u.city, u.company);
    }

    const agents = [
      {
        id: 'ag-1',
        user_id: 'u-agent-1',
        agency_name: 'HIVE Premier Estates',
        license_number: 'DRE #02184932',
        specialization: 'Luxury Villas & Architectural Homes',
        experience_years: 12,
        rating: 4.9,
        reviews_count: 84,
        total_sales: 142,
        languages: 'English, French',
        verified: 1,
        featured: 1,
      },
      {
        id: 'ag-2',
        user_id: 'u-agent-2',
        agency_name: 'HIVE Skyline Advisory',
        license_number: 'NY-10401298841',
        specialization: 'Penthouses & Commercial Towers',
        experience_years: 15,
        rating: 4.9,
        reviews_count: 67,
        total_sales: 118,
        languages: 'English, Mandarin',
        verified: 1,
        featured: 1,
      },
      {
        id: 'ag-3',
        user_id: 'u-agent-3',
        agency_name: 'HIVE Coastal Group',
        license_number: 'FL-BK3491820',
        specialization: 'Waterfront Residences & Boutique Retail',
        experience_years: 9,
        rating: 4.8,
        reviews_count: 52,
        total_sales: 94,
        languages: 'English, Spanish',
        verified: 1,
        featured: 1,
      },
    ];

    const insertAgent = db.prepare(
      `INSERT OR IGNORE INTO agents (id, user_id, agency_name, license_number, specialization, experience_years, rating, reviews_count, total_sales, languages, verified, featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const a of agents) {
      insertAgent.run(
        a.id, a.user_id, a.agency_name, a.license_number, a.specialization,
        a.experience_years, a.rating, a.reviews_count, a.total_sales,
        a.languages, a.verified, a.featured
      );
    }

    const properties = [
      {
        id: 'prop-1',
        slug: 'aurelia-skyline-estate-beverly-hills',
        owner_id: 'u-agent-1',
        agent_id: 'ag-1',
        title: 'The Aurelia Skyline Estate',
        description:
          'Perched above the glittering lights of Beverly Hills, The Aurelia is a cantilevered travertine-and-glass architectural masterpiece. Spanning 6,850 sq ft across two luminous levels, the residence boasts an infinity-edge reflection pool, double-height gallery living pavilion, Calacatta gold chef kitchen, private wellness spa, wine vault, and motorized floor-to-ceiling Fleetwood walls that dissolve the boundary between indoors and sweeping city vistas.',
        listing_type: 'buy',
        property_type: 'villa',
        status: 'active',
        verified: 1,
        featured: 1,
        price: 8950000,
        price_unit: 'total',
        currency: 'USD',
        address: '1428 Summit Ridge Drive',
        locality: 'Beverly Crest',
        city: 'Beverly Hills',
        state: 'CA',
        country: 'United States',
        postal_code: '90210',
        latitude: 34.0901,
        longitude: -118.4065,
        bedrooms: 5,
        bathrooms: 6.5,
        area_sqft: 6850,
        lot_size_sqft: 18400,
        year_built: 2025,
        parking_spaces: 4,
        floors: 2,
        floor_number: 0,
        furnishing: 'furnished',
        facing: 'South-West',
        floor_plan_url: '',
        views_count: 1420,
        daysAgo: 1,
        images: [
          { url: '/images/hero-villa.jpg', caption: 'Twilight exterior & infinity pool skyline view' },
          { url: '/images/pool-garden.jpg', caption: 'Resort-style travertine pool terrace' },
          { url: '/images/interior-kitchen.jpg', caption: 'Bespoke Calacatta gold marble kitchen' },
          { url: '/images/interior-bedroom.jpg', caption: 'Primary sanctuary overlooking gardens' },
        ],
        amenities: [
          ['Infinity Pool', 'Outdoor'],
          ['Smart Home Automation', 'Technology'],
          ['Private Cinema', 'Lifestyle'],
          ['Wine Cellar', 'Lifestyle'],
          ['EV Charging Station', 'Parking'],
          ['24/7 Security & CCTV', 'Security'],
          ['Private Gym & Spa', 'Wellness'],
          ['Solar Roof Array', 'Sustainability'],
        ],
        nearby: [
          { name: 'Beverly Hills High School', category: 'school', distance_km: 2.1 },
          { name: 'Cedars-Sinai Medical Center', category: 'hospital', distance_km: 3.4 },
          { name: 'Rodeo Drive Collection', category: 'shopping', distance_km: 2.8 },
          { name: 'Wilshire/La Cienega Station', category: 'transport', distance_km: 4.0 },
        ],
      },
      {
        id: 'prop-2',
        slug: 'emerald-limestone-villa-beverly-hills',
        owner_id: 'u-seller-1',
        agent_id: 'ag-1',
        title: 'Villa Solis Courtyard Residence',
        description:
          'A serene contemporary limestone villa crafted around mature olive trees and manicured boxwood courtyards. Sunlight pours through blackened-steel window walls into soaring living rooms, an entertainer’s walnut kitchen, and five en-suite bedrooms designed for quiet indoor-outdoor California living.',
        listing_type: 'buy',
        property_type: 'villa',
        status: 'active',
        verified: 1,
        featured: 1,
        price: 4650000,
        price_unit: 'total',
        currency: 'USD',
        address: '892 Olivewood Terrace',
        locality: 'Holmby Hills',
        city: 'Beverly Hills',
        state: 'CA',
        country: 'United States',
        postal_code: '90024',
        latitude: 34.0736,
        longitude: -118.4311,
        bedrooms: 4,
        bathrooms: 5,
        area_sqft: 4920,
        lot_size_sqft: 12200,
        year_built: 2024,
        parking_spaces: 3,
        floors: 2,
        floor_number: 0,
        furnishing: 'semi-furnished',
        facing: 'South',
        floor_plan_url: '',
        views_count: 980,
        daysAgo: 3,
        images: [
          { url: '/images/villa-emerald.jpg', caption: 'Warm limestone facade & courtyard pool' },
          { url: '/images/interior-kitchen.jpg', caption: 'Chef kitchen with waterfall island' },
          { url: '/images/interior-bedroom.jpg', caption: 'Sunlit primary bedroom suite' },
          { url: '/images/pool-garden.jpg', caption: 'Golden hour pool deck' },
        ],
        amenities: [
          ['Heated Swimming Pool', 'Outdoor'],
          ['Landscaped Courtyard', 'Outdoor'],
          ['Outdoor Kitchen & BBQ', 'Outdoor'],
          ['Home Office Suite', 'Lifestyle'],
          ['Central Climate Control', 'Comfort'],
          ['Gated Driveway', 'Security'],
        ],
        nearby: [
          { name: 'Harvard-Westlake School', category: 'school', distance_km: 3.1 },
          { name: 'UCLA Medical Center', category: 'hospital', distance_km: 2.4 },
          { name: 'Westfield Century City', category: 'shopping', distance_km: 1.9 },
          { name: 'Expo/Sepulveda Station', category: 'transport', distance_km: 3.7 },
        ],
      },
      {
        id: 'prop-3',
        slug: 'skyline-crown-penthouse-manhattan',
        owner_id: 'u-agent-2',
        agent_id: 'ag-2',
        title: 'The Crown Glass Penthouse',
        description:
          'Occupying the entire 58th floor with unobstructed 360-degree Manhattan skyline panoramas, this turnkey residence pairs museum-grade craftsmanship with warm herringbone white oak, custom bronze millwork, bespoke travertine hearths, and private keyed elevator access.',
        listing_type: 'buy',
        property_type: 'apartment',
        status: 'active',
        verified: 1,
        featured: 1,
        price: 6200000,
        price_unit: 'total',
        currency: 'USD',
        address: '410 West 57th Street, PH-58',
        locality: 'Midtown West',
        city: 'Manhattan',
        state: 'NY',
        country: 'United States',
        postal_code: '10019',
        latitude: 40.7681,
        longitude: -73.9875,
        bedrooms: 3,
        bathrooms: 3.5,
        area_sqft: 3480,
        lot_size_sqft: 0,
        year_built: 2024,
        parking_spaces: 2,
        floors: 1,
        floor_number: 58,
        furnishing: 'furnished',
        facing: 'East-South-West',
        floor_plan_url: '',
        views_count: 1640,
        daysAgo: 2,
        images: [
          { url: '/images/penthouse-skyline.jpg', caption: 'Panoramic sunset living room' },
          { url: '/images/interior-kitchen.jpg', caption: 'Calacatta gold island & dining nook' },
          { url: '/images/interior-bedroom.jpg', caption: 'Calm corner master suite' },
        ],
        amenities: [
          ['24/7 Concierge & Doorman', 'Security'],
          ['Private Elevator Foyer', 'Lifestyle'],
          ['Sky Lounge & Terrace', 'Lifestyle'],
          ['Fitness Center & Lap Pool', 'Wellness'],
          ['Valet Parking', 'Parking'],
          ['Triple-Pane Acoustic Glass', 'Comfort'],
        ],
        nearby: [
          { name: 'Ethical Culture Fieldston', category: 'school', distance_km: 1.1 },
          { name: 'Mount Sinai West', category: 'hospital', distance_km: 0.7 },
          { name: 'The Shops at Columbus Circle', category: 'shopping', distance_km: 0.4 },
          { name: '57th St / Columbus Circle Subway', category: 'transport', distance_km: 0.3 },
        ],
      },
      {
        id: 'prop-4',
        slug: 'cedar-terrace-residences-san-francisco',
        owner_id: 'u-agent-1',
        agent_id: 'ag-1',
        title: 'The Cedar Terrace Apartments',
        description:
          'Architect-designed boutique apartment living nestled along a tree-lined San Francisco promenade. Each home features private planted cedar loggias, radiant-heated oak flooring, Miele appliances, abundant natural daylight, and shared rooftop gardens with Bay views.',
        listing_type: 'rent',
        property_type: 'apartment',
        status: 'active',
        verified: 1,
        featured: 1,
        price: 7850,
        price_unit: 'month',
        currency: 'USD',
        address: '2150 Pacific Avenue, Unit 4B',
        locality: 'Pacific Heights',
        city: 'San Francisco',
        state: 'CA',
        country: 'United States',
        postal_code: '94115',
        latitude: 37.7931,
        longitude: -122.4307,
        bedrooms: 2,
        bathrooms: 2,
        area_sqft: 1580,
        lot_size_sqft: 0,
        year_built: 2023,
        parking_spaces: 1,
        floors: 1,
        floor_number: 4,
        furnishing: 'furnished',
        facing: 'South',
        floor_plan_url: '',
        views_count: 860,
        daysAgo: 4,
        images: [
          { url: '/images/apartment-courtyard.jpg', caption: 'Cedar balconies & landscaped courtyard' },
          { url: '/images/interior-bedroom.jpg', caption: 'Quiet garden-facing bedroom' },
          { url: '/images/interior-kitchen.jpg', caption: 'Modern marble & walnut kitchen' },
        ],
        amenities: [
          ['Rooftop Sky Garden', 'Outdoor'],
          ['Bike Storage & EV Bays', 'Parking'],
          ['Package Concierge', 'Security'],
          ['Co-Working Lounge', 'Lifestyle'],
          ['Pet Friendly', 'Lifestyle'],
          ['High-Speed Fiber Ready', 'Technology'],
        ],
        nearby: [
          { name: 'Drew School', category: 'school', distance_km: 0.9 },
          { name: 'UCSF Medical Center', category: 'hospital', distance_km: 1.8 },
          { name: 'Fillmore Street Boutiques', category: 'shopping', distance_km: 0.5 },
          { name: 'Muni 1-California Line', category: 'transport', distance_km: 0.2 },
        ],
      },
      {
        id: 'prop-5',
        slug: 'sandstone-heritage-house-austin',
        owner_id: 'u-seller-1',
        agent_id: 'ag-3',
        title: 'Sandstone Grove Family House',
        description:
          'Thoughtfully designed independent residence combining warm Texas sandstone craftsmanship with architectural steel pergolas and expansive emerald lawns. Offers open-plan family living, detached studio casita, shaded outdoor dining, and effortless access to Austin’s top schools and greenbelts.',
        listing_type: 'buy',
        property_type: 'house',
        status: 'active',
        verified: 1,
        featured: 1,
        price: 1890000,
        price_unit: 'total',
        currency: 'USD',
        address: '418 Rollingwood Drive',
        locality: 'Westlake Hills',
        city: 'Austin',
        state: 'TX',
        country: 'United States',
        postal_code: '78746',
        latitude: 30.2785,
        longitude: -97.7912,
        bedrooms: 4,
        bathrooms: 3.5,
        area_sqft: 3420,
        lot_size_sqft: 14500,
        year_built: 2023,
        parking_spaces: 2,
        floors: 2,
        floor_number: 0,
        furnishing: 'semi-furnished',
        facing: 'East',
        floor_plan_url: '',
        views_count: 740,
        daysAgo: 5,
        images: [
          { url: '/images/house-heritage.jpg', caption: 'Sandstone exterior & golden hour garden' },
          { url: '/images/interior-kitchen.jpg', caption: 'Chef kitchen & breakfast bar' },
          { url: '/images/interior-bedroom.jpg', caption: 'Warm oak primary suite' },
          { url: '/images/pool-garden.jpg', caption: 'Private backyard retreat' },
        ],
        amenities: [
          ['Private Lawn & Garden', 'Outdoor'],
          ['Detached Guest Studio', 'Lifestyle'],
          ['Covered Pergola Patio', 'Outdoor'],
          ['Rainwater Harvesting', 'Sustainability'],
          ['Smart Thermostat & Locks', 'Technology'],
          ['2-Car Garage', 'Parking'],
        ],
        nearby: [
          { name: 'Eanes Elementary School', category: 'school', distance_km: 1.2 },
          { name: 'St. David’s Medical Center', category: 'hospital', distance_km: 4.5 },
          { name: 'Barton Creek Square', category: 'shopping', distance_km: 2.3 },
          { name: 'Downtown MetroRail', category: 'transport', distance_km: 4.8 },
        ],
      },
      {
        id: 'prop-6',
        slug: 'horizon-one-commercial-tower-manhattan',
        owner_id: 'u-agent-2',
        agent_id: 'ag-2',
        title: 'Horizon One Class-A Tower',
        description:
          'Institutional-grade commercial glass tower positioned in the heart of Midtown’s financial corridor. Featuring deep navy-tinted curtain walls with bronze architectural fins, LEED Platinum certification, landscaped public plaza, destination-dispatch elevators, and column-free floor plates ideal for flagship headquarters.',
        listing_type: 'buy',
        property_type: 'commercial',
        status: 'active',
        verified: 1,
        featured: 1,
        price: 18500000,
        price_unit: 'total',
        currency: 'USD',
        address: '720 Third Avenue',
        locality: 'Midtown East',
        city: 'Manhattan',
        state: 'NY',
        country: 'United States',
        postal_code: '10017',
        latitude: 40.7527,
        longitude: -73.9733,
        bedrooms: 0,
        bathrooms: 8,
        area_sqft: 24500,
        lot_size_sqft: 8200,
        year_built: 2025,
        parking_spaces: 28,
        floors: 6,
        floor_number: 1,
        furnishing: 'semi-furnished',
        facing: 'East',
        floor_plan_url: '',
        views_count: 690,
        daysAgo: 6,
        images: [
          { url: '/images/commercial-tower.jpg', caption: 'Class-A glass tower & stone plaza' },
          { url: '/images/office-interior.jpg', caption: 'Full-floor executive suite buildout' },
        ],
        amenities: [
          ['LEED Platinum Certified', 'Sustainability'],
          ['Destination Dispatch Elevators', 'Technology'],
          ['Underground Executive Parking', 'Parking'],
          ['24/7 Biometric Security', 'Security'],
          ['Backup Generator Power', 'Technology'],
          ['Landscaped Plaza', 'Outdoor'],
        ],
        nearby: [
          { name: 'NYU Langone Health', category: 'hospital', distance_km: 1.4 },
          { name: 'Grand Central Terminal', category: 'transport', distance_km: 0.3 },
          { name: 'Fifth Avenue Retail', category: 'shopping', distance_km: 0.9 },
        ],
      },
      {
        id: 'prop-7',
        slug: 'atelier-executive-office-san-francisco',
        owner_id: 'u-agent-2',
        agent_id: 'ag-2',
        title: 'Atelier Executive Sky Suite',
        description:
          'Turnkey Class-A executive office tailored for venture funds, architecture studios, and AI leadership teams. Includes glass-enclosed boardroom, warm oak workstations, dark navy acoustic paneling, brass linear lighting, private espresso bar, and golden-hour panoramic skyline views.',
        listing_type: 'rent',
        property_type: 'office',
        status: 'active',
        verified: 1,
        featured: 0,
        price: 18500,
        price_unit: 'month',
        currency: 'USD',
        address: '545 Mission Street, Floor 22',
        locality: 'SoMa Financial District',
        city: 'San Francisco',
        state: 'CA',
        country: 'United States',
        postal_code: '94105',
        latitude: 37.7897,
        longitude: -122.3972,
        bedrooms: 0,
        bathrooms: 3,
        area_sqft: 4200,
        lot_size_sqft: 0,
        year_built: 2024,
        parking_spaces: 6,
        floors: 1,
        floor_number: 22,
        furnishing: 'furnished',
        facing: 'West',
        floor_plan_url: '',
        views_count: 510,
        daysAgo: 7,
        images: [
          { url: '/images/office-interior.jpg', caption: 'Panoramic executive workspace & boardroom' },
          { url: '/images/commercial-tower.jpg', caption: 'Tower arrival & plaza' },
        ],
        amenities: [
          ['Dual Fiber Redundancy', 'Technology'],
          ['Acoustic Glass Boardrooms', 'Lifestyle'],
          ['Private Espresso Pantry', 'Lifestyle'],
          ['Keycard Floor Access', 'Security'],
          ['EV Garage Allocation', 'Parking'],
        ],
        nearby: [
          { name: 'Salesforce Transit Center', category: 'transport', distance_km: 0.2 },
          { name: 'Embarcadero Center', category: 'shopping', distance_km: 0.6 },
          { name: 'St. Francis Memorial', category: 'hospital', distance_km: 2.0 },
        ],
      },
      {
        id: 'prop-8',
        slug: 'azure-palm-pool-villa-miami-beach',
        owner_id: 'u-agent-3',
        agent_id: 'ag-3',
        title: 'Azure Palm Terrace Retreat',
        description:
          'Private resort living moments from the bay in Miami Beach. Centered around a turquoise infinity pool and travertine sun terrace framed by towering cypress palms, this airy furnished villa offers seamless indoor-outdoor entertaining, chef kitchen, and five tranquil guest suites.',
        listing_type: 'rent',
        property_type: 'villa',
        status: 'active',
        verified: 1,
        featured: 1,
        price: 22000,
        price_unit: 'month',
        currency: 'USD',
        address: '1045 North Venetian Drive',
        locality: 'Venetian Islands',
        city: 'Miami Beach',
        state: 'FL',
        country: 'United States',
        postal_code: '33139',
        latitude: 25.7924,
        longitude: -80.1597,
        bedrooms: 4,
        bathrooms: 4.5,
        area_sqft: 4100,
        lot_size_sqft: 10800,
        year_built: 2024,
        parking_spaces: 3,
        floors: 2,
        floor_number: 0,
        furnishing: 'furnished',
        facing: 'South-East',
        floor_plan_url: '',
        views_count: 1120,
        daysAgo: 8,
        images: [
          { url: '/images/pool-garden.jpg', caption: 'Private infinity pool & Mediterranean terrace' },
          { url: '/images/villa-emerald.jpg', caption: 'Front courtyard elevation' },
          { url: '/images/interior-bedroom.jpg', caption: 'Primary garden suite' },
          { url: '/images/interior-kitchen.jpg', caption: 'Designer marble kitchen' },
        ],
        amenities: [
          ['Infinity Lap Pool', 'Outdoor'],
          ['Outdoor Lounge Cabana', 'Outdoor'],
          ['Hurricane Impact Glass', 'Security'],
          ['Smart Climate Zoning', 'Comfort'],
          ['Private Boat Access Nearby', 'Lifestyle'],
        ],
        nearby: [
          { name: 'Miami Beach Senior High', category: 'school', distance_km: 1.9 },
          { name: 'Mount Sinai Medical Center', category: 'hospital', distance_km: 3.1 },
          { name: 'Lincoln Road District', category: 'shopping', distance_km: 1.4 },
          { name: 'Venetian Causeway Express', category: 'transport', distance_km: 0.4 },
        ],
      },
      {
        id: 'prop-9',
        slug: 'marina-marble-loft-miami-beach',
        owner_id: 'u-agent-3',
        agent_id: 'ag-3',
        title: 'The Marble Kitchen Loft',
        description:
          'Curated coastal residence spotlighting an architectural Calacatta gold kitchen, custom walnut joinery, dark navy matte cabinetry, and sun-drenched open dining spaces. Ideal for buyers seeking lock-and-leave luxury minutes from beaches and galleries.',
        listing_type: 'buy',
        property_type: 'apartment',
        status: 'active',
        verified: 1,
        featured: 0,
        price: 1650000,
        price_unit: 'total',
        currency: 'USD',
        address: '1755 Bayshore Court, Unit 1102',
        locality: 'Sunset Harbour',
        city: 'Miami Beach',
        state: 'FL',
        country: 'United States',
        postal_code: '33139',
        latitude: 25.7945,
        longitude: -80.1436,
        bedrooms: 2,
        bathrooms: 2.5,
        area_sqft: 2040,
        lot_size_sqft: 0,
        year_built: 2024,
        parking_spaces: 2,
        floors: 1,
        floor_number: 11,
        furnishing: 'furnished',
        facing: 'West',
        floor_plan_url: '',
        views_count: 610,
        daysAgo: 9,
        images: [
          { url: '/images/interior-kitchen.jpg', caption: 'Signature Calacatta gold kitchen' },
          { url: '/images/penthouse-skyline.jpg', caption: 'Open sunset living area' },
          { url: '/images/interior-bedroom.jpg', caption: 'Serene master bedroom' },
        ],
        amenities: [
          ['Bayfront Pool Deck', 'Outdoor'],
          ['Concierge Desk', 'Security'],
          ['Private Wine Storage', 'Lifestyle'],
          ['Wellness Sauna', 'Wellness'],
          ['Covered Parking', 'Parking'],
        ],
        nearby: [
          { name: 'North Beach Elementary', category: 'school', distance_km: 2.2 },
          { name: 'Sunset Harbour Shops', category: 'shopping', distance_km: 0.3 },
          { name: 'Miami Beach Marina', category: 'transport', distance_km: 1.7 },
        ],
      },
      {
        id: 'prop-10',
        slug: 'oak-sanctuary-suite-austin',
        owner_id: 'u-seller-1',
        agent_id: 'ag-1',
        title: 'Oak Sanctuary Modern Flat',
        description:
          'Quiet minimalist lease designed for discerning professionals. Features custom oak slat paneling, blackout linen drapery, designer marble bath, serene greenbelt outlook, and dedicated work alcove steps from South Congress cafes.',
        listing_type: 'rent',
        property_type: 'apartment',
        status: 'active',
        verified: 1,
        featured: 0,
        price: 4200,
        price_unit: 'month',
        currency: 'USD',
        address: '1320 South Congress Ave, #308',
        locality: 'South Congress',
        city: 'Austin',
        state: 'TX',
        country: 'United States',
        postal_code: '78704',
        latitude: 30.2504,
        longitude: -97.7495,
        bedrooms: 2,
        bathrooms: 2,
        area_sqft: 1340,
        lot_size_sqft: 0,
        year_built: 2024,
        parking_spaces: 1,
        floors: 1,
        floor_number: 3,
        furnishing: 'furnished',
        facing: 'North-East',
        floor_plan_url: '',
        views_count: 425,
        daysAgo: 10,
        images: [
          { url: '/images/interior-bedroom.jpg', caption: 'Calm oak-paneled master suite' },
          { url: '/images/apartment-courtyard.jpg', caption: 'Boutique courtyard building' },
          { url: '/images/interior-kitchen.jpg', caption: 'Marble island kitchen' },
        ],
        amenities: [
          ['Resort Courtyard Pool', 'Outdoor'],
          ['Fitness Studio', 'Wellness'],
          ['Smart Access Control', 'Security'],
          ['EV Charging', 'Parking'],
        ],
        nearby: [
          { name: 'Travis Heights Elementary', category: 'school', distance_km: 1.0 },
          { name: 'Ascension Seton Medical', category: 'hospital', distance_km: 3.5 },
          { name: 'South Congress Avenue', category: 'shopping', distance_km: 0.1 },
          { name: 'Congress Transit Hub', category: 'transport', distance_km: 0.4 },
        ],
      },
      {
        id: 'prop-11',
        slug: 'westlake-ridge-residential-plot-austin',
        owner_id: 'u-seller-1',
        agent_id: 'ag-3',
        title: 'Westlake Ridge Estate Plot',
        description:
          'Rare shovel-ready residential building parcel inside a private gated enclave overlooking rolling green hills. Full utilities at curb, architectural guidelines approved for a custom 6,000+ sq ft single-family home, surrounded by mature oaks and quiet private roads.',
        listing_type: 'buy',
        property_type: 'plot',
        status: 'active',
        verified: 1,
        featured: 0,
        price: 920000,
        price_unit: 'total',
        currency: 'USD',
        address: 'Lot 14, Ridgeview Estate Circle',
        locality: 'Westlake Hills',
        city: 'Austin',
        state: 'TX',
        country: 'United States',
        postal_code: '78746',
        latitude: 30.2912,
        longitude: -97.8105,
        bedrooms: 0,
        bathrooms: 0,
        area_sqft: 21780,
        lot_size_sqft: 21780,
        year_built: 2025,
        parking_spaces: 0,
        floors: 1,
        floor_number: 0,
        furnishing: 'unfurnished',
        facing: 'West',
        floor_plan_url: '',
        views_count: 340,
        daysAgo: 12,
        images: [
          { url: '/images/house-heritage.jpg', caption: 'Architectural concept precedent on adjacent lot' },
          { url: '/images/pool-garden.jpg', caption: 'Potential outdoor pool & terrace orientation' },
        ],
        amenities: [
          ['Utilities Stubbed at Curb', 'Technology'],
          ['Gated Private Enclave', 'Security'],
          ['Panoramic Hilltop Views', 'Outdoor'],
          ['Approved Architectural Envelope', 'Lifestyle'],
        ],
        nearby: [
          { name: 'Westlake High School', category: 'school', distance_km: 1.8 },
          { name: 'Hill Country Galleria', category: 'shopping', distance_km: 5.2 },
          { name: 'Loop 360 Access', category: 'transport', distance_km: 0.9 },
        ],
      },
      {
        id: 'prop-12',
        slug: 'flagship-corner-retail-shop-manhattan',
        owner_id: 'u-agent-2',
        agent_id: 'ag-2',
        title: 'Mercer Corner Flagship Shop',
        description:
          'High-visibility corner retail showroom ideal for luxury fashion, horology, design galleries, or specialty hospitality. Soaring 16-foot ceilings, bronze-framed full-height storefront glass, rear loading access, and strong daily pedestrian foot traffic.',
        listing_type: 'rent',
        property_type: 'shop',
        status: 'active',
        verified: 1,
        featured: 0,
        price: 14800,
        price_unit: 'month',
        currency: 'USD',
        address: '118 Mercer Street, Ground Retail',
        locality: 'SoHo',
        city: 'Manhattan',
        state: 'NY',
        country: 'United States',
        postal_code: '10012',
        latitude: 40.7242,
        longitude: -73.9991,
        bedrooms: 0,
        bathrooms: 2,
        area_sqft: 2150,
        lot_size_sqft: 0,
        year_built: 2022,
        parking_spaces: 0,
        floors: 1,
        floor_number: 1,
        furnishing: 'unfurnished',
        facing: 'East',
        floor_plan_url: '',
        views_count: 475,
        daysAgo: 14,
        images: [
          { url: '/images/commercial-tower.jpg', caption: 'Premier avenue storefront building' },
          { url: '/images/office-interior.jpg', caption: 'Clean architectural gallery lighting interior' },
        ],
        amenities: [
          ['Corner Frontage Display', 'Outdoor'],
          ['16-ft Double-Height Ceilings', 'Lifestyle'],
          ['Commercial HVAC Installed', 'Comfort'],
          ['Freight & Loading Access', 'Parking'],
        ],
        nearby: [
          { name: 'Spring St Subway', category: 'transport', distance_km: 0.2 },
          { name: 'Broadway Shopping Corridor', category: 'shopping', distance_km: 0.1 },
          { name: 'Lenox Health Greenwich', category: 'hospital', distance_km: 1.5 },
        ],
      },
      {
        id: 'prop-13',
        slug: 'laurel-canyon-glass-house-beverly-hills',
        owner_id: 'u-seller-1',
        agent_id: 'ag-1',
        title: 'Laurel Ridge Pavilion House',
        description:
          'Recently submitted architectural hillside residence awaiting platform verification review. Features soaring cedar soffits, private heated plunge pool, three generous suites, and gated canyon privacy.',
        listing_type: 'buy',
        property_type: 'house',
        status: 'pending',
        verified: 0,
        featured: 0,
        price: 3250000,
        price_unit: 'total',
        currency: 'USD',
        address: '8420 Kirkwood Drive',
        locality: 'Laurel Canyon',
        city: 'Beverly Hills',
        state: 'CA',
        country: 'United States',
        postal_code: '90046',
        latitude: 34.1112,
        longitude: -118.3748,
        bedrooms: 3,
        bathrooms: 3.5,
        area_sqft: 3180,
        lot_size_sqft: 9400,
        year_built: 2025,
        parking_spaces: 2,
        floors: 2,
        floor_number: 0,
        furnishing: 'unfurnished',
        facing: 'South',
        floor_plan_url: '',
        views_count: 14,
        daysAgo: 0,
        images: [
          { url: '/images/villa-emerald.jpg', caption: 'Exterior architectural facade' },
          { url: '/images/interior-bedroom.jpg', caption: 'Master suite view' },
        ],
        amenities: [
          ['Heated Plunge Pool', 'Outdoor'],
          ['Canyon Views', 'Outdoor'],
          ['Gated Entry', 'Security'],
        ],
        nearby: [
          { name: 'Wonderland Avenue School', category: 'school', distance_km: 1.3 },
          { name: 'Sunset Strip Dining', category: 'dining', distance_km: 1.6 },
        ],
      },
    ];

    const insertProp = db.prepare(
      `INSERT INTO properties (
        id, slug, owner_id, agent_id, title, description, listing_type, property_type,
        status, verified, featured, price, price_unit, currency, address, locality,
        city, state, country, postal_code, latitude, longitude, bedrooms, bathrooms,
        area_sqft, lot_size_sqft, year_built, parking_spaces, floors, floor_number,
        furnishing, facing, floor_plan_url, nearby_places_json, views_count, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, datetime('now', ?), datetime('now', ?)
      )`
    );
    const insertImg = db.prepare(
      `INSERT INTO property_images (id, property_id, url, caption, is_primary, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    const insertAm = db.prepare(
      `INSERT INTO property_amenities (id, property_id, name, category)
       VALUES (?, ?, ?, ?)`
    );

    for (const p of properties) {
      const offset = `-${p.daysAgo} days`;
      insertProp.run(
        p.id, p.slug, p.owner_id, p.agent_id, p.title, p.description, p.listing_type, p.property_type,
        p.status, p.verified, p.featured, p.price, p.price_unit, p.currency, p.address, p.locality,
        p.city, p.state, p.country, p.postal_code, p.latitude, p.longitude, p.bedrooms, p.bathrooms,
        p.area_sqft, p.lot_size_sqft, p.year_built, p.parking_spaces, p.floors, p.floor_number,
        p.furnishing, p.facing, p.floor_plan_url, JSON.stringify(p.nearby), p.views_count, offset, offset
      );
      p.images.forEach((img, idx) => {
        insertImg.run(crypto.randomUUID(), p.id, img.url, img.caption, idx === 0 ? 1 : 0, idx);
      });
      p.amenities.forEach(([name, category]) => {
        insertAm.run(crypto.randomUUID(), p.id, name, category);
      });
    }

    // Reviews
    const insertReview = db.prepare(
      `INSERT INTO reviews (id, property_id, agent_id, user_id, rating, title, comment)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    insertReview.run(
      'rev-1', 'prop-1', 'ag-1', 'u-buyer-1', 5,
      'Unmatched architectural caliber',
      'Touring The Aurelia at dusk was unforgettable. The lighting, travertine detailing, and seamless skyline views exceed every listing photo.'
    );
    insertReview.run(
      'rev-2', 'prop-3', 'ag-2', 'u-buyer-1', 5,
      'Seamless private viewing with Marcus',
      'True full-floor serenity above Manhattan. Marcus had floor plans, HOA comps, and tax assessments ready before we arrived.'
    );
    insertReview.run(
      'rev-3', 'prop-4', 'ag-1', 'u-seller-1', 5,
      'Thoughtful design & quiet street',
      'The cedar terraces and sunlight make this apartment stand out immediately in Pacific Heights.'
    );

    // Favorites for demo buyer
    db.prepare(`INSERT OR IGNORE INTO favorites (id, user_id, property_id) VALUES (?, ?, ?)`).run(
      'fav-1', 'u-buyer-1', 'prop-1'
    );
    db.prepare(`INSERT OR IGNORE INTO favorites (id, user_id, property_id) VALUES (?, ?, ?)`).run(
      'fav-2', 'u-buyer-1', 'prop-3'
    );

    // Sample Inquiry
    db.prepare(
      `INSERT INTO inquiries (id, property_id, user_id, agent_id, name, email, phone, message, inquiry_type, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      'inq-1', 'prop-1', 'u-buyer-1', 'ag-1',
      'Aria Kapoor', 'aria@hive.realestate', '+1 (415) 555-0123',
      'Interested in private tour availability next week and full architectural floor plans.',
      'info', 'new'
    );
    db.prepare(
      `INSERT INTO inquiries (id, property_id, user_id, agent_id, name, email, phone, message, inquiry_type, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      'inq-2', 'prop-3', 'u-buyer-1', 'ag-2',
      'Aria Kapoor', 'aria@hive.realestate', '+1 (415) 555-0123',
      'Could you share recent building comps and common charge breakdown?',
      'offer', 'contacted'
    );

    // Sample Appointment
    db.prepare(
      `INSERT INTO appointments (id, property_id, user_id, agent_id, visitor_name, visitor_email, visitor_phone, visit_date, visit_time, visit_mode, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      'apt-1', 'prop-1', 'u-buyer-1', 'ag-1',
      'Aria Kapoor', 'aria@hive.realestate', '+1 (415) 555-0123',
      '2026-12-30', '16:30', 'in_person',
      'Sunset tour requested to experience city lights.', 'confirmed'
    );

    // Sample Report for Admin queue
    db.prepare(
      `INSERT INTO reports (id, property_id, reporter_id, reason, details, status)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      'rep-1', 'prop-11', 'u-buyer-1',
      'Request boundary survey confirmation',
      'Please confirm updated lot survey dimensions are attached before closing.',
      'open'
    );

    // Notifications
    const insertNotif = db.prepare(
      `INSERT INTO notifications (id, user_id, title, message, type, link)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    insertNotif.run(
      'not-1', 'u-buyer-1',
      'Tour Confirmed: The Aurelia Skyline Estate',
      'Elena Vance confirmed your in-person sunset viewing for Dec 30 at 4:30 PM.',
      'appointment', '/dashboard'
    );
    insertNotif.run(
      'not-2', 'u-admin-1',
      '1 New Listing Awaiting Verification',
      'Laurel Ridge Pavilion House submitted by David Brooks needs approval.',
      'approval', '/dashboard/admin'
    );
    insertNotif.run(
      'not-3', 'u-agent-1',
      'New Buyer Inquiry',
      'Aria Kapoor inquired about The Aurelia Skyline Estate.',
      'inquiry', '/dashboard/seller'
    );

    // Platform settings
    const insertSetting = db.prepare(
      `INSERT OR REPLACE INTO platform_settings (key, value) VALUES (?, ?)`
    );
    insertSetting.run('site_name', 'HIVE');
    insertSetting.run('tagline', 'Find Your Place. Build Your Future.');
    insertSetting.run('auto_approve_verified_agents', 'false');
    insertSetting.run('support_email', 'concierge@hive.realestate');
    insertSetting.run('default_currency', 'USD');

    // Recently viewed sample
    db.prepare(`INSERT INTO property_views (id, property_id, user_id, session_key) VALUES (?, ?, ?, ?)`).run(
      'pv-1', 'prop-1', 'u-buyer-1', 'demo'
    );
    db.prepare(`INSERT INTO property_views (id, property_id, user_id, session_key) VALUES (?, ?, ?, ?)`).run(
      'pv-2', 'prop-4', 'u-buyer-1', 'demo'
    );

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
