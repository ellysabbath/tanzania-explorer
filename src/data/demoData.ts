import type { Place, BudgetOption, Guide, Accommodation, Review } from '../types';

/* ================================================================== */
/*  PLACES                                                             */
/* ================================================================== */

export const places: Place[] = [
  {
    id: 'serengeti',
    name: 'Serengeti National Park',
    region: 'Mara',
    category: 'safari',
    rating: 4.9,
    reviews: 2847,
    budgetTag: 'high',
    image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800',
    gallery: [
      'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800',
      'https://images.unsplash.com/photo-1547970810-dc1eac37d174?w=800',
      'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?w=800',
    ],
    description:
      "The Serengeti is Tanzania's oldest and most popular national park, famous for the annual wildebeest migration and its abundant wildlife.",
    history:
      'Established in 1951, Serengeti means "endless plains" in Maasai. It is a UNESCO World Heritage Site.',
    mapUrl: 'https://www.google.com/maps?q=Serengeti+National+Park',
    howToGetThere: [
      { mode: 'Flight', cost: '$300-500', time: '1.5 hrs from Arusha' },
      { mode: 'Private Car', cost: '$150-300', time: '6-8 hrs from Arusha' },
      { mode: 'Bus', cost: '$30-50', time: '10+ hrs' },
    ],
    bestTime: 'June - October (dry season for wildlife viewing)',
    entryFees: { citizen: 10000, resident: 60000, nonResident: 70 },
    openingHours: '6:00 AM - 6:00 PM daily',
    safetyTips: [
      'Always stay in vehicle during game drives',
      'Follow guide instructions',
      'Do not feed animals',
    ],
    whatToWear: [
      'Neutral colored clothing',
      'Sun hat',
      'Binoculars',
      'Warm layers for early mornings',
    ],
    nearby: ['ngorongoro', 'tarangire'],
    familyFriendly: true,
  },
  {
    id: 'zanzibar',
    name: 'Zanzibar Beaches',
    region: 'Zanzibar',
    category: 'beach',
    rating: 4.8,
    reviews: 3201,
    budgetTag: 'mid',
    image: 'https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?w=800',
    gallery: [
      'https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?w=800',
      'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800',
    ],
    description:
      'Pristine white sand beaches, turquoise waters, and rich Swahili culture make Zanzibar a tropical paradise.',
    history:
      'Zanzibar was a major trading hub for spices and slaves, with Stone Town a UNESCO World Heritage Site.',
    mapUrl: 'https://www.google.com/maps?q=Zanzibar',
    howToGetThere: [
      { mode: 'Ferry', cost: '$35-50', time: '2 hrs from Dar es Salaam' },
      { mode: 'Flight', cost: '$80-150', time: '20 min from Dar' },
    ],
    bestTime: 'June - October and December - February',
    entryFees: { citizen: 0, resident: 0, nonResident: 0 },
    openingHours: '24/7 public beaches',
    safetyTips: [
      'Watch for strong tides',
      'Respect local dress code in Stone Town',
      'Use reef-safe sunscreen',
    ],
    whatToWear: [
      'Swimwear (beaches only)',
      'Modest clothing in town',
      'Sandals',
    ],
    nearby: ['stone-town'],
    familyFriendly: true,
  },
  {
    id: 'kilimanjaro',
    name: 'Mount Kilimanjaro',
    region: 'Kilimanjaro',
    category: 'mountain',
    rating: 4.9,
    reviews: 1893,
    budgetTag: 'high',
    image: 'https://images.unsplash.com/photo-1589556264800-08ae9e129a8c?w=800',
    gallery: [
      'https://images.unsplash.com/photo-1589556264800-08ae9e129a8c?w=800',
      'https://images.unsplash.com/photo-1523805009345-7448845a9e53?w=800',
    ],
    description:
      "Africa's highest peak at 5,895m. A bucket-list trek through five climate zones to the roof of Africa.",
    history:
      'First summited in 1889 by Hans Meyer. Known as the "White Mountain" by locals.',
    mapUrl: 'https://www.google.com/maps?q=Mount+Kilimanjaro',
    howToGetThere: [
      { mode: 'Flight', cost: '$200-400', time: '1 hr from Dar to KIA' },
      { mode: 'Bus', cost: '$10-20', time: '8 hrs from Dar' },
    ],
    bestTime: 'January-March and June-October',
    entryFees: { citizen: 30000, resident: 100000, nonResident: 70 },
    openingHours: 'Treks start at park gates 7:00 AM',
    safetyTips: [
      'Acclimatize properly',
      'Use registered guides only',
      'Carry emergency oxygen',
    ],
    whatToWear: [
      'Layered clothing',
      'Waterproof jacket',
      'Trekking boots',
      'Warm down jacket',
    ],
    nearby: ['materuni', 'chemka'],
    familyFriendly: false,
  },
  {
    id: 'ngorongoro',
    name: 'Ngorongoro Crater',
    region: 'Arusha',
    category: 'safari',
    rating: 4.9,
    reviews: 2103,
    budgetTag: 'high',
    image: 'https://images.unsplash.com/photo-1534177616072-ef7dc120449d?w=800',
    gallery: ['https://images.unsplash.com/photo-1534177616072-ef7dc120449d?w=800'],
    description:
      "The world's largest inactive volcanic caldera, home to the Big Five in a stunning natural amphitheater.",
    history: 'Formed 2-3 million years ago. UNESCO World Heritage Site since 1979.',
    mapUrl: 'https://www.google.com/maps?q=Ngorongoro+Crater',
    howToGetThere: [{ mode: 'Private Car', cost: '$100-200', time: '3 hrs from Arusha' }],
    bestTime: 'Year-round, best June-October',
    entryFees: { citizen: 10000, resident: 60000, nonResident: 70 },
    openingHours: '6:00 AM - 6:00 PM',
    safetyTips: ['Stay in vehicle', 'Do not litter', 'Respect wildlife distance'],
    whatToWear: ['Warm layers', 'Sun protection', 'Binoculars'],
    nearby: ['serengeti', 'tarangire'],
    familyFriendly: true,
  },
  {
    id: 'materuni',
    name: 'Materuni Waterfalls',
    region: 'Kilimanjaro',
    category: 'hidden',
    rating: 4.6,
    reviews: 876,
    budgetTag: 'low',
    image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=800',
    gallery: ['https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=800'],
    description:
      'A stunning 80m waterfall near Moshi, with a coffee plantation tour and refreshing swim.',
    history:
      'Located in a Chagga village, the waterfall has been a local gathering place for generations.',
    mapUrl: 'https://www.google.com/maps?q=Materuni+Waterfalls',
    howToGetThere: [
      { mode: 'Daladala', cost: '$2', time: '45 min from Moshi' },
      { mode: 'Private Taxi', cost: '$30', time: '30 min from Moshi' },
    ],
    bestTime: 'Year-round, best after rains (April-May)',
    entryFees: { citizen: 5000, resident: 10000, nonResident: 10 },
    openingHours: '8:00 AM - 5:00 PM',
    safetyTips: [
      'Slippery paths when wet',
      'Swim with caution in cold water',
      'Hire local guide',
    ],
    whatToWear: ['Water shoes', 'Quick-dry clothes', 'Towel', 'Camera'],
    nearby: ['kilimanjaro', 'chemka'],
    familyFriendly: true,
  },
  {
    id: 'chemka',
    name: 'Chemka Hot Springs (Kikuletwa)',
    region: 'Arusha',
    category: 'hidden',
    rating: 4.7,
    reviews: 654,
    budgetTag: 'low',
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800',
    gallery: ['https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800'],
    description:
      'Crystal-clear turquoise hot springs surrounded by lush trees, perfect for swimming.',
    history:
      'A natural geothermal spring discovered by locals, now a popular day-trip destination.',
    mapUrl: 'https://www.google.com/maps?q=Chemka+Hot+Springs',
    howToGetThere: [
      { mode: 'Daladala', cost: '$5', time: '2 hrs from Arusha' },
      { mode: 'Private Taxi', cost: '$80', time: '1.5 hrs from Arusha' },
    ],
    bestTime: 'Year-round, best June-October',
    entryFees: { citizen: 5000, resident: 10000, nonResident: 10 },
    openingHours: '8:00 AM - 6:00 PM',
    safetyTips: [
      'Safe for kids with life jackets',
      'Do not dive from trees',
      'Respect local rules',
    ],
    whatToWear: ['Swimwear', 'Towel', 'Sunscreen', 'Water shoes'],
    nearby: ['materuni', 'kilimanjaro'],
    familyFriendly: true,
  },
  {
    id: 'stone-town',
    name: 'Stone Town',
    region: 'Zanzibar',
    category: 'culture',
    rating: 4.7,
    reviews: 1543,
    budgetTag: 'mid',
    image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800',
    gallery: ['https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800'],
    description:
      'UNESCO-listed historic town blending Swahili, Arab, Indian, and European influences.',
    history:
      'The old capital of Zanzibar and a major trading port with rich history.',
    mapUrl: 'https://www.google.com/maps?q=Stone+Town+Zanzibar',
    howToGetThere: [
      { mode: 'Ferry', cost: '$35-50', time: '2 hrs from Dar' },
      { mode: 'Flight', cost: '$80-150', time: '20 min' },
    ],
    bestTime: 'June-October (dry season)',
    entryFees: { citizen: 0, resident: 0, nonResident: 0 },
    openingHours: 'Free to explore (some sites have hours)',
    safetyTips: ['Dress modestly', 'Beware of touts', 'Ask before taking photos'],
    whatToWear: ['Modest clothing', 'Comfortable walking shoes'],
    nearby: ['zanzibar'],
    familyFriendly: true,
  },
  {
    id: 'tarangire',
    name: 'Tarangire National Park',
    region: 'Manyara',
    category: 'safari',
    rating: 4.6,
    reviews: 987,
    budgetTag: 'mid',
    image: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=800',
    gallery: ['https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=800'],
    description:
      'Famous for its giant baobab trees and large elephant herds.',
    history:
      'Established in 1970, named after the Tarangire River that flows through the park.',
    mapUrl: 'https://www.google.com/maps?q=Tarangire+National+Park',
    howToGetThere: [
      { mode: 'Private Car', cost: '$80-150', time: '2 hrs from Arusha' },
    ],
    bestTime: 'June-October (dry season)',
    entryFees: { citizen: 10000, resident: 60000, nonResident: 60 },
    openingHours: '6:00 AM - 6:00 PM',
    safetyTips: ['Stay in vehicle', 'Follow guide', 'Carry water'],
    whatToWear: ['Neutral clothing', 'Sun hat', 'Binoculars'],
    nearby: ['ngorongoro', 'serengeti'],
    familyFriendly: true,
  },
  {
    id: 'maasai-boma',
    name: 'Maasai Boma Experience',
    region: 'Arusha',
    category: 'culture',
    rating: 4.5,
    reviews: 432,
    budgetTag: 'low',
    image: 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?w=800',
    gallery: ['https://images.unsplash.com/photo-1523805009345-7448845a9e53?w=800'],
    description:
      'Visit a traditional Maasai village and learn about their culture, dance, and way of life.',
    history:
      'The Maasai are a Nilotic ethnic group inhabiting northern Tanzania and southern Kenya.',
    mapUrl: 'https://www.google.com/maps?q=Maasai+Boma+Arusha',
    howToGetThere: [
      { mode: 'Daladala', cost: '$3', time: '1 hr from Arusha' },
      { mode: 'Private Taxi', cost: '$40', time: '45 min' },
    ],
    bestTime: 'Year-round',
    entryFees: { citizen: 5000, resident: 10000, nonResident: 20 },
    openingHours: '8:00 AM - 5:00 PM',
    safetyTips: [
      'Ask before photographing people',
      'Respect their customs',
      'Negotiate prices for crafts',
    ],
    whatToWear: ['Modest clothing', 'Comfortable shoes'],
    nearby: ['tarangire', 'chemka'],
    familyFriendly: true,
  },
  {
    id: 'lake-natron',
    name: 'Lake Natron',
    region: 'Arusha',
    category: 'hidden',
    rating: 4.7,
    reviews: 321,
    budgetTag: 'mid',
    image: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=800',
    gallery: ['https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=800'],
    description:
      'A surreal salt lake where flamingos breed, with stunning red water and volcanic landscapes.',
    history:
      'A highly alkaline lake that supports unique ecosystems, including flamingo breeding grounds.',
    mapUrl: 'https://www.google.com/maps?q=Lake+Natron',
    howToGetThere: [
      { mode: 'Private Car', cost: '$200-350', time: '5-6 hrs from Arusha' },
    ],
    bestTime: 'June-October',
    entryFees: { citizen: 10000, resident: 40000, nonResident: 50 },
    openingHours: '6:00 AM - 6:00 PM',
    safetyTips: ['Carry water', 'Avoid swimming (alkaline)', 'Hire local guide'],
    whatToWear: ['Sun protection', 'Closed shoes', 'Neutral clothing'],
    nearby: ['serengeti', 'ngorongoro'],
    familyFriendly: false,
  },
];

/* ================================================================== */
/*  BUDGET OPTIONS                                                     */
/* ================================================================== */

export const budgetOptions: BudgetOption[] = [
  {
    level: 'low',
    label: 'Backpacker',
    accommodation: 25,
    food: 15,
    transport: 10,
    guide: 20,
    color: 'emerald',
    description: 'Hostels, local food, daladala & public buses',
    tips: [
      'Take bus from Arusha to Moshi $3 instead of taxi $50',
      'Eat at local "hoteli" for $3-5 meals',
      'Share safari jeeps with other travelers',
      'Camp inside parks ($30/night vs $300 lodge)',
    ],
  },
  {
    level: 'mid',
    label: 'Mid-Range',
    accommodation: 100,
    food: 40,
    transport: 50,
    guide: 60,
    color: 'ocean',
    description: 'Mid hotels, tour guide, private taxi',
    tips: [
      'Book tours directly with guides to save 20%',
      'Travel in shoulder season for better rates',
      'Use local SIM for cheaper data',
    ],
  },
  {
    level: 'high',
    label: 'Luxury',
    accommodation: 600,
    food: 150,
    transport: 200,
    guide: 150,
    color: 'amber',
    description: '5-star lodges, private safari jeep, flights',
    tips: [
      'Book through lodges for complimentary transfers',
      'Ask about all-inclusive packages',
      'Private guides can customize everything',
    ],
  },
];

/* ================================================================== */
/*  GUIDES                                                             */
/* ================================================================== */

export const guides: Guide[] = [
  {
    id: 'g1',
    name: 'Joseph Mwangi',
    photo: 'https://i.pravatar.cc/150?img=12',
    languages: ['English', 'Swahili', 'French'],
    experience: 12,
    rating: 4.9,
    reviews: 234,
    pricePerDay: 80,
    bio: 'Certified safari guide with 12 years experience in Northern Tanzania circuit. Expert in Serengeti and Ngorongoro.',
    specialties: ['Safari', 'Photography Tours', 'Big Five'],
  },
  {
    id: 'g2',
    name: 'Amina Hassan',
    photo: 'https://i.pravatar.cc/150?img=45',
    languages: ['English', 'Swahili', 'Arabic'],
    experience: 8,
    rating: 4.8,
    reviews: 178,
    pricePerDay: 65,
    bio: 'Zanzibar cultural guide and beach specialist. Stone Town walking tours and spice farm visits.',
    specialties: ['Culture', 'Beach', 'Food Tours'],
  },
  {
    id: 'g3',
    name: 'David Kimaro',
    photo: 'https://i.pravatar.cc/150?img=33',
    languages: ['English', 'Swahili', 'German'],
    experience: 15,
    rating: 5.0,
    reviews: 312,
    pricePerDay: 120,
    bio: 'Mount Kilimanjaro mountain guide, 15 years, 200+ successful summits. Safety certified.',
    specialties: ['Mountain', 'Kilimanjaro', 'Trekking'],
  },
];

/* ================================================================== */
/*  ACCOMMODATIONS (rich data for Stay Detail page)                    */
/* ================================================================== */

export const accommodations: Accommodation[] = [
  {
    id: 'a1',
    name: 'Serengeti Safari Lodge',
    placeId: 'serengeti',
    hostId: 'host1',
    type: 'lodge',
    budget: 'high',
    pricePerNight: 450,
    rating: 4.9,
    reviews: 234,
    amenities: [
      'WiFi',
      'Breakfast',
      'Pool',
      'Safari',
      'Restaurant',
      'Bar',
      'Parking',
      'Room Service',
    ],
    features: [
      'Savanna view',
      'Sunset deck',
      'Private guide',
      'Airport transfer',
    ],
    description:
      'Luxury lodge overlooking the Serengeti plains with full-board service, guided game drives, and an infinity pool facing the savanna.',
    history:
      "Built in 2010 by the Kilimanjaro Hospitality Group, this lodge has hosted over 15,000 guests and is consistently rated among Tanzania's top safari lodges.",
    image:
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
    gallery: [
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800',
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
    ],
    rooms: 24,
    maxGuests: 48,
    address: 'Serengeti National Park, Mara Region',
    mapUrl: 'https://www.google.com/maps?q=Serengeti+National+Park',
    checkInTime: '2:00 PM',
    checkOutTime: '11:00 AM',
    rules: [
      'No smoking inside rooms',
      'Pets not allowed',
      'Quiet hours 10 PM – 6 AM',
      'Children under 12 stay free with parents',
    ],
    cancellationPolicy:
      'Free cancellation up to 7 days before check-in. 50% refund 3–7 days before. No refund within 72 hours.',
  },
  {
    id: 'a2',
    name: 'Zanzibar Beach Hostel',
    placeId: 'zanzibar',
    hostId: 'host1',
    type: 'hostel',
    budget: 'low',
    pricePerNight: 25,
    rating: 4.5,
    reviews: 178,
    amenities: ['WiFi', 'Pool', 'Breakfast', 'Kitchen'],
    features: ['Beachfront', 'Surf rental', 'Sunset bar'],
    description:
      'Budget-friendly beach hostel with shared dorms and private rooms steps from the ocean. Perfect for backpackers and solo travelers.',
    history:
      'Opened in 2018, this hostel has become a favorite among young travelers exploring Zanzibar.',
    image:
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
    gallery: [
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=800',
    ],
    rooms: 12,
    maxGuests: 36,
    address: 'Nungwi Beach, Zanzibar',
    mapUrl: 'https://www.google.com/maps?q=Nungwi+Beach+Zanzibar',
    checkInTime: '12:00 PM',
    checkOutTime: '10:00 AM',
    rules: [
      'Quiet hours 11 PM – 7 AM',
      'No smoking in dorms',
      'Lockers provided',
    ],
    cancellationPolicy:
      'Free cancellation up to 48 hours before check-in. No refund within 48 hours.',
  },
  {
    id: 'a3',
    name: 'Stone Town Hotel',
    placeId: 'stone-town',
    type: 'hotel',
    budget: 'mid',
    pricePerNight: 95,
    rating: 4.7,
    reviews: 156,
    amenities: ['WiFi', 'Breakfast', 'AC', 'Restaurant'],
    features: ['Historic building', 'Rooftop terrace', 'Ocean view'],
    description:
      'Boutique hotel in the heart of Stone Town, blending Swahili architecture with modern comforts.',
    history:
      "Housed in a 19th-century merchant's mansion restored in 2015.",
    image:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
    gallery: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
    ],
    rooms: 18,
    maxGuests: 40,
    address: 'Shangani Street, Stone Town, Zanzibar',
    mapUrl: 'https://www.google.com/maps?q=Stone+Town+Zanzibar',
    checkInTime: '2:00 PM',
    checkOutTime: '11:00 AM',
    rules: ['Modest dress in common areas', 'No smoking indoors'],
    cancellationPolicy: 'Free cancellation up to 5 days before check-in.',
  },
  {
    id: 'a4',
    name: 'Kilimanjaro View Lodge',
    placeId: 'kilimanjaro',
    type: 'lodge',
    budget: 'mid',
    pricePerNight: 120,
    rating: 4.6,
    reviews: 189,
    amenities: ['WiFi', 'Breakfast', 'AC', 'Restaurant', 'Bar'],
    features: ['Mountain view', 'Garden', 'Mountain guide'],
    description:
      'Comfortable lodge with stunning views of Mount Kilimanjaro, ideal base for trekkers.',
    history: 'Established in 2012 by a former mountain guide.',
    image:
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
    gallery: [
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800',
    ],
    rooms: 16,
    maxGuests: 32,
    address: 'Moshi, Kilimanjaro Region',
    mapUrl: 'https://www.google.com/maps?q=Moshi+Tanzania',
    checkInTime: '1:00 PM',
    checkOutTime: '10:00 AM',
    rules: ['No smoking', 'Pets by request'],
    cancellationPolicy: 'Free cancellation up to 3 days before check-in.',
  },
  {
    id: 'a5',
    name: 'Materuni Homestay',
    placeId: 'materuni',
    hostId: 'host1',
    type: 'homestay',
    budget: 'low',
    pricePerNight: 30,
    rating: 4.8,
    reviews: 78,
    amenities: ['Breakfast', 'Coffee Farm', 'Home Cooking'],
    features: ['Waterfall view', 'Cultural experience', 'Farm tour'],
    description:
      'Authentic Chagga family homestay with coffee farm tours and home-cooked meals.',
    history:
      'Family-run since 2005, welcoming guests from around the world to experience Chagga culture.',
    image:
      'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800',
    gallery: [
      'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800',
      'https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=800',
    ],
    rooms: 4,
    maxGuests: 8,
    address: 'Materuni Village, Moshi',
    mapUrl: 'https://www.google.com/maps?q=Materuni+Waterfalls',
    checkInTime: 'Flexible',
    checkOutTime: 'Flexible',
    rules: [
      'Respect family customs',
      'Vegetarian meals available on request',
    ],
    cancellationPolicy: 'Free cancellation anytime before check-in.',
  },
  {
    id: 'a6',
    name: 'Chemka Eco Camp',
    placeId: 'chemka',
    type: 'hostel',
    budget: 'low',
    pricePerNight: 20,
    rating: 4.4,
    reviews: 92,
    amenities: ['Pool', 'Food', 'WiFi'],
    features: ['Hot springs access', 'Garden', 'Campfire'],
    description:
      'Eco-friendly camp near Chemka Hot Springs with tented and dormitory accommodation.',
    image:
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
    gallery: [
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
    ],
    rooms: 10,
    maxGuests: 24,
    address: 'Chemka, Arusha Region',
    mapUrl: 'https://www.google.com/maps?q=Chemka+Hot+Springs',
    checkInTime: '12:00 PM',
    checkOutTime: '10:00 AM',
    rules: ['No noise after 10 PM', 'Respect nature'],
    cancellationPolicy:
      'Free cancellation up to 24 hours before check-in.',
  },
];

/* ================================================================== */
/*  REVIEWS                                                            */
/* ================================================================== */

export const reviews: Review[] = [
  {
    id: 'r1',
    placeId: 'serengeti',
    userName: 'Sarah Johnson',
    rating: 5,
    comment:
      'Absolutely incredible! Saw the Big Five in one day. Joseph our guide was amazing!',
    verified: true,
    date: '2024-08-15',
  },
  {
    id: 'r2',
    placeId: 'serengeti',
    userName: 'Michael Chen',
    rating: 5,
    comment: 'The wildebeest migration was a once-in-a-lifetime experience.',
    verified: true,
    date: '2024-07-22',
  },
  {
    id: 'r3',
    placeId: 'zanzibar',
    userName: 'Emma Williams',
    rating: 5,
    comment:
      'Paradise! Nungwi beach is stunning. Remember to dress modestly in Stone Town.',
    verified: true,
    date: '2024-09-01',
  },
  {
    id: 'r4',
    placeId: 'chemka',
    userName: 'Tom Brown',
    rating: 4,
    comment:
      'Beautiful clear water. Great for kids with life jackets. Getting there was a bit rough.',
    verified: false,
    date: '2024-06-10',
  },
  {
    id: 'r5',
    placeId: 'kilimanjaro',
    userName: 'Lisa Anderson',
    rating: 5,
    comment:
      'Summited via Machame route! Hard but worth every step. David was an awesome guide.',
    verified: true,
    date: '2024-10-05',
  },
];

/* ================================================================== */
/*  TRAVEL INFO                                                        */
/* ================================================================== */

export const travelInfo = {
  visa: [
    {
      country: 'USA, UK, EU, Canada',
      requirement: 'Visa required - e-Visa available',
      cost: '$50',
      link: 'https://visa.immigration.go.tz',
    },
    {
      country: 'Kenya, Uganda, Rwanda',
      requirement: 'Free visa on arrival',
      cost: 'Free',
      link: '#',
    },
    {
      country: 'China, India',
      requirement: 'Visa required - e-Visa',
      cost: '$50',
      link: 'https://visa.immigration.go.tz',
    },
  ],
  health: [
    'Yellow Fever certificate required from endemic countries',
    'Malaria prophylaxis recommended (consult doctor)',
    'Routine vaccinations: Hepatitis A/B, Typhoid, Tetanus',
    'Travel insurance strongly recommended',
  ],
  culture: [
    {
      rule: 'Zanzibar dress code',
      tip: 'Cover shoulders and knees in Stone Town. Swimwear only on beaches.',
    },
    {
      rule: 'Maasai interactions',
      tip: 'Always ask before photographing. Negotiate craft prices politely.',
    },
    {
      rule: 'Tipping',
      tip: '10% in restaurants. $10-20/day for safari guides.',
    },
    {
      rule: 'Greetings',
      tip: 'Handshakes are important. "Jambo" or "Habari" are friendly greetings.',
    },
  ],
  emergency: {
    police: '999',
    ambulance: '112',
    touristPolice: '+255 22 211 4444',
  },
};