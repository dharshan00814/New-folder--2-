export type CarModel = {
  name: string;
  tag: string;
  price: string;
  description: string;
  fuel: string;
  transmission: string;
  image: string;
  imageAlt: string;
};

export const dealerProfile = {
  ownerName: 'Apex Hyundai Motors',
  tagline: 'Authorized Hyundai Experience',
  phone: '+91 98765 43210',
  whatsapp: '+91 98765 43210',
  email: 'sales@apexhyundaimotors.in',
  address: 'NH 48, Near City Mall, Hyderabad, Telangana',
};

export const featuredCars: CarModel[] = [
  {
    name: 'Creta',
    tag: 'Best Seller',
    price: 'From 11.0 L',
    description: 'Premium SUV styling, connected tech, and a confident city-to-highway drive.',
    fuel: 'Petrol / Diesel',
    transmission: 'Manual / Automatic',
    image:
      'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'White SUV parked on a city street',
  },
  {
    name: 'Venue',
    tag: 'Urban Ready',
    price: 'From 8.2 L',
    description: 'Compact footprint, strong presence, and smart convenience features for daily use.',
    fuel: 'Petrol / Diesel',
    transmission: 'Manual / Automatic',
    image:
      'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Modern compact car on an open road',
  },
  {
    name: 'Verna',
    tag: 'Sedan Choice',
    price: 'From 11.0 L',
    description: 'Sharp design, spacious cabin, and a premium feel built for long drives.',
    fuel: 'Petrol',
    transmission: 'Manual / Automatic',
    image:
      'https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Premium silver sedan photographed outdoors',
  },
  {
    name: 'Exter',
    tag: 'New Launch',
    price: 'From 6.1 L',
    description: 'Youthful SUV attitude with flexible space and easy ownership costs.',
    fuel: 'Petrol / CNG',
    transmission: 'Manual / Automatic',
    image:
      'https://images.unsplash.com/photo-1523983388277-336a66bf9bcd?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Compact SUV driving through a scenic landscape',
  },
];

export const services = [
  'Book a test drive',
  'Compare trims and colors',
  'Instant financing support',
  'Service and maintenance plans',
];

export const highlights = [
  { value: '1,200+', label: 'Happy customers' },
  { value: '24 hrs', label: 'Fast quote turnaround' },
  { value: '98%', label: 'Customer satisfaction' },
];
