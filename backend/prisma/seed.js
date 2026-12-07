import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const CATEGORIES = [
  {
    name: 'Electronics & Audio',
    slug: 'electronics-audio',
    description: 'Studio-grade headphones, wireless speakers, and personal audio systems.',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Computing & Accessories',
    slug: 'computing-accessories',
    description: 'Ultrabooks, mechanical keyboards, precision mice, and USB-C hubs.',
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Smart Home',
    slug: 'smart-home',
    description: 'Ambient lighting, smart thermostats, security cameras, and voice hubs.',
    imageUrl: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Fashion & Apparel',
    slug: 'fashion-apparel',
    description: 'Minimalist tailored outerwear, merino knitwear, and everyday essentials.',
    imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Footwear & Activewear',
    slug: 'footwear-activewear',
    description: 'Performance running shoes, studio sneakers, and breathable athletic gear.',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Watches & Eyewear',
    slug: 'watches-eyewear',
    description: 'Precision chronographs, smartwatches, and polarized architectural frames.',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Home & Kitchen',
    slug: 'home-kitchen',
    description: 'Specialty espresso gear, ceramic tableware, and minimalist desk lamps.',
    imageUrl: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Beauty & Personal Care',
    slug: 'beauty-personal-care',
    description: 'Botanical skincare serums, sonic cleansing devices, and travel grooming kits.',
    imageUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
  },
];

const PRODUCTS_DATA = [
  // Electronics & Audio (4)
  {
    name: 'Aether Studio ANC Wireless Headphones',
    slug: 'aether-studio-anc-headphones',
    brand: 'AetherSound',
    categorySlug: 'electronics-audio',
    price: 299.99,
    discountPercent: 15,
    stock: 42,
    isFeatured: true,
    isTrending: true,
    salesCount: 318,
    description: 'Flagship hybrid active noise-cancelling over-ear headphones engineered with 40mm beryllium-coated drivers, multipoint Bluetooth 5.4, and 45-hour battery endurance in anodized aluminum.',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Driver: '40mm Dynamic Beryllium',
      Connectivity: 'Bluetooth 5.4, USB-C Audio, 3.5mm',
      BatteryLife: '45 Hours (ANC On)',
      Weight: '254g',
      Warranty: '2 Years',
    },
  },
  {
    name: 'Pulse Pro True Wireless Earbuds',
    slug: 'pulse-pro-tws-earbuds',
    brand: 'AetherSound',
    categorySlug: 'electronics-audio',
    price: 169.00,
    discountPercent: 10,
    stock: 65,
    isFeatured: true,
    isTrending: true,
    salesCount: 412,
    description: 'Adaptive spatial audio earbuds with lossless wireless codec support, IPX5 sweat resistance, and wireless Qi charging case.',
    images: [
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      NoiseCancellation: 'Adaptive 48dB ANC',
      WaterResistance: 'IPX5',
      TotalBattery: '32 Hours with Case',
      Charging: 'USB-C & Qi Wireless',
    },
  },
  {
    name: 'Monolith 360 Portable Hi-Fi Speaker',
    slug: 'monolith-360-portable-speaker',
    brand: 'VeloAcoustic',
    categorySlug: 'electronics-audio',
    price: 219.50,
    discountPercent: 12,
    stock: 19,
    isFeatured: false,
    isTrending: true,
    salesCount: 164,
    description: 'Omnidirectional acoustic cylinder wrapped in woven acoustic fabric with dual passive radiators and 24-hour outdoor playback.',
    images: [
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      OutputPower: '40W RMS',
      Protection: 'IP67 Dust & Water Resistant',
      Battery: '24 Hours',
      Connectivity: 'Bluetooth 5.3, AirPlay 2',
    },
  },
  {
    name: 'StudioCast USB-C Condenser Microphone',
    slug: 'studiocast-usbc-microphone',
    brand: 'VeloAcoustic',
    categorySlug: 'electronics-audio',
    price: 139.00,
    discountPercent: 0,
    stock: 7,
    isFeatured: false,
    isTrending: false,
    salesCount: 95,
    description: 'Broadcast-quality cardioid condenser microphone with integrated hardware gain dial, zero-latency headphone monitoring, and desk shock mount.',
    images: [
      'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      SampleRate: '24-bit / 96kHz',
      PolarPattern: 'Cardioid',
      Interface: 'USB-C',
      Monitoring: '3.5mm Zero-Latency',
    },
  },

  // Computing & Accessories (4)
  {
    name: 'NovaBook Air 14 M-Series Ultrabook',
    slug: 'novabook-air-14-ultrabook',
    brand: 'NovaTech',
    categorySlug: 'computing-accessories',
    price: 1299.00,
    discountPercent: 8,
    stock: 14,
    isFeatured: true,
    isTrending: true,
    salesCount: 225,
    description: 'Featherweight CNC-milled aluminum 14-inch laptop featuring a 2.8K 120Hz IPS display, 16GB unified memory, 512GB NVMe SSD, and silent fanless acoustics.',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Display: '14.2" 2880x1800 120Hz',
      Memory: '16GB LPDDR5X',
      Storage: '512GB PCIe 4.0 NVMe',
      Battery: '18 Hours Video Playback',
      Weight: '1.24 kg',
    },
  },
  {
    name: 'KeyCraft Pro 75% Mechanical Keyboard',
    slug: 'keycraft-pro-75-mechanical-keyboard',
    brand: 'KeyCraft',
    categorySlug: 'computing-accessories',
    price: 149.00,
    discountPercent: 15,
    stock: 34,
    isFeatured: true,
    isTrending: true,
    salesCount: 289,
    description: 'Gasket-mounted wireless mechanical keyboard with hot-swappable tactile switches, PBT double-shot keycaps, and machined rotary volume encoder.',
    images: [
      'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Layout: '75% Compact (84 Keys)',
      Switches: 'Hot-Swappable Tactile',
      Connectivity: '2.4GHz, Bluetooth 5.1, USB-C',
      Frame: 'CNC Aluminum Top Case',
    },
  },
  {
    name: 'ErgoGlide Precision Wireless Mouse',
    slug: 'ergoglide-precision-wireless-mouse',
    brand: 'KeyCraft',
    categorySlug: 'computing-accessories',
    price: 89.99,
    discountPercent: 10,
    stock: 52,
    isFeatured: false,
    isTrending: false,
    salesCount: 340,
    description: 'Sculpted ergonomic productivity mouse with magnetic electromagnetic scroll wheel, 8000 DPI glass-tracking sensor, and multi-host switching.',
    images: [
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Sensor: '8000 DPI Darkfield Optical',
      Battery: '70 Days USB-C Rechargeable',
      Buttons: '7 Programmable',
      Weight: '132g',
    },
  },
  {
    name: 'ThunderDock 11-in-1 USB-C Hub',
    slug: 'thunderdock-11-in-1-usbc-hub',
    brand: 'NovaTech',
    categorySlug: 'computing-accessories',
    price: 79.00,
    discountPercent: 20,
    stock: 5,
    isFeatured: false,
    isTrending: false,
    salesCount: 190,
    description: 'Dual 4K 60Hz HDMI + DisplayPort docking station with 100W Power Delivery pass-through, 2.5GbE Ethernet, and UHS-II SD card reader.',
    images: [
      'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Ports: '2x HDMI, 3x USB-A, 2x USB-C, RJ45, SD/TF, Audio',
      PowerDelivery: '100W Pass-Through',
      Enclosure: 'Space Gray Aluminum',
    },
  },

  // Smart Home (4)
  {
    name: 'Lumina Smart Ambient Desk & Floor Bar',
    slug: 'lumina-smart-ambient-light-bar',
    brand: 'LuminaHome',
    categorySlug: 'smart-home',
    price: 119.00,
    discountPercent: 10,
    stock: 28,
    isFeatured: true,
    isTrending: false,
    salesCount: 147,
    description: 'Matter-enabled tunable white and 16-million color architectural light bar with sunrise circadian automation and app sync.',
    images: [
      'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Protocol: 'Matter over Wi-Fi / Thread',
      ColorTemp: '2000K - 6500K + RGBIC',
      Brightness: '1200 Lumens',
      VoiceControl: 'Alexa, Google Home, Siri',
    },
  },
  {
    name: 'ClimaSense Smart Learning Thermostat',
    slug: 'climasense-smart-thermostat',
    brand: 'LuminaHome',
    categorySlug: 'smart-home',
    price: 189.00,
    discountPercent: 15,
    stock: 22,
    isFeatured: false,
    isTrending: true,
    salesCount: 132,
    description: 'Sapphire-glass wall thermostat that optimizes HVAC schedules using room occupancy sensors and real-time weather telemetry.',
    images: [
      'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Display: '2.4" High-Contrast OLED',
      Sensors: 'Temp, Humidity, Proximity, Ambient Light',
      Compatibility: '95% of 24V HVAC Systems',
    },
  },
  {
    name: 'Sentinel 2K Indoor Pan-Tilt Camera',
    slug: 'sentinel-2k-indoor-camera',
    brand: 'SentinelSec',
    categorySlug: 'smart-home',
    price: 69.99,
    discountPercent: 0,
    stock: 46,
    isFeatured: false,
    isTrending: false,
    salesCount: 205,
    description: 'Encrypted 2K QHD home security camera with motorized 360-degree tracking, infrared night vision, and local microSD storage.',
    images: [
      'https://images.unsplash.com/photo-1557324232-b8917d3c3dcb?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Resolution: '2560 x 1440 (2K QHD)',
      PanTilt: '360° Horizontal, 114° Vertical',
      Storage: 'microSD up to 256GB + Cloud',
    },
  },
  {
    name: 'PureAir HEPA-13 Smart Purifier',
    slug: 'pureair-hepa13-smart-purifier',
    brand: 'LuminaHome',
    categorySlug: 'smart-home',
    price: 249.00,
    discountPercent: 18,
    stock: 15,
    isFeatured: true,
    isTrending: false,
    salesCount: 178,
    description: 'Whisper-quiet 360-degree air purifier capturing 99.97% of ultra-fine particles, allergens, and VOC odors for rooms up to 500 sq ft.',
    images: [
      'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Filtration: 'True HEPA-13 + Activated Carbon',
      NoiseLevel: '21 dB Sleep Mode',
      Coverage: '500 sq ft',
    },
  },

  // Fashion & Apparel (4)
  {
    name: 'Nordic Tailored Merino Wool Overcoat',
    slug: 'nordic-tailored-merino-overcoat',
    brand: 'AtelierK',
    categorySlug: 'fashion-apparel',
    price: 265.00,
    discountPercent: 20,
    stock: 18,
    isFeatured: true,
    isTrending: true,
    salesCount: 156,
    description: 'Structured double-faced Italian merino wool overcoat with horn buttons, breathable Bemberg lining, and clean architectural lapels.',
    images: [
      'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Material: '80% Merino Wool, 20% Recycled Polyamide',
      Fit: 'Modern Tailored',
      Care: 'Dry Clean Only',
      Color: 'Midnight Navy',
    },
  },
  {
    name: 'Essential Heavyweight Organic Crewneck',
    slug: 'essential-heavyweight-organic-crewneck',
    brand: 'AtelierK',
    categorySlug: 'fashion-apparel',
    price: 68.00,
    discountPercent: 0,
    stock: 85,
    isFeatured: false,
    isTrending: true,
    salesCount: 490,
    description: '420gsm GOTS-certified organic French terry sweatshirt with dropped shoulders, ribbed cuffs, and garment-dyed finish.',
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Fabric: '100% Organic Cotton (420 GSM)',
      PreShrunk: 'Yes',
      Origin: 'Portugal',
    },
  },
  {
    name: 'AeroWeave Japanese Selvedge Denim Jacket',
    slug: 'aeroweave-selvedge-denim-jacket',
    brand: 'KuroCraft',
    categorySlug: 'fashion-apparel',
    price: 158.00,
    discountPercent: 10,
    stock: 24,
    isFeatured: false,
    isTrending: false,
    salesCount: 112,
    description: '13oz indigo-dyed selvedge denim trucker jacket tailored with brushed brass hardware and hidden interior utility pockets.',
    images: [
      'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Fabric: '13oz Japanese Red-Line Selvedge',
      Hardware: 'Brushed Antique Brass',
      Fit: 'Boxy Classic',
    },
  },
  {
    name: 'Transit Water-Repellent Tech Parka',
    slug: 'transit-water-repellent-parka',
    brand: 'AtelierK',
    categorySlug: 'fashion-apparel',
    price: 195.00,
    discountPercent: 15,
    stock: 6,
    isFeatured: false,
    isTrending: false,
    salesCount: 84,
    description: '3-layer seam-sealed commuter parka engineered with PFC-free DWR finish, storm hood, and magnetic placket closures.',
    images: [
      'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      WaterproofRating: '15,000mm Hydrostatic Head',
      Breathability: '10,000g/m²/24h',
      Seams: 'Fully Taped',
    },
  },

  // Footwear & Activewear (4)
  {
    name: 'Velocity Carbon Runner Shoes',
    slug: 'velocity-carbon-runner-shoes',
    brand: 'StrideLab',
    categorySlug: 'footwear-activewear',
    price: 175.00,
    discountPercent: 12,
    stock: 38,
    isFeatured: true,
    isTrending: true,
    salesCount: 365,
    description: 'Responsive marathon road runners featuring dual-density nitrogen-infused foam, engineered knit upper, and high-grip rubber outsole.',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Drop: '8mm Heel-to-Toe',
      Weight: '218g (Men US 9)',
      Midsole: 'Nitrogen-Infused PEBA',
    },
  },
  {
    name: 'Court Minimalist Full-Grain Leather Sneakers',
    slug: 'court-minimalist-leather-sneakers',
    brand: 'StrideLab',
    categorySlug: 'footwear-activewear',
    price: 145.00,
    discountPercent: 0,
    stock: 44,
    isFeatured: true,
    isTrending: false,
    salesCount: 274,
    description: 'Hand-stitched Italian Nappa leather low-top sneakers with cushioned cork footbed and Margom cup sole.',
    images: [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Upper: 'Full-Grain Calfskin Leather',
      Lining: 'Breathable Micro-Suede',
      Sole: 'Stitched Rubber Cup Sole',
    },
  },
  {
    name: 'MotionFlex Seamless Training Pullover',
    slug: 'motionflex-seamless-training-pullover',
    brand: 'StrideLab',
    categorySlug: 'footwear-activewear',
    price: 74.00,
    discountPercent: 10,
    stock: 57,
    isFeatured: false,
    isTrending: false,
    salesCount: 189,
    description: 'Four-way stretch moisture-wicking training top with laser-perforated ventilation zones and reflective seam piping.',
    images: [
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Fabric: '78% Recycled Nylon, 22% Elastane',
      Features: 'Anti-Odor Silver Ion Treatment',
    },
  },
  {
    name: 'Apex Trail Waterproof Hiking Boots',
    slug: 'apex-trail-waterproof-boots',
    brand: 'TerraGear',
    categorySlug: 'footwear-activewear',
    price: 210.00,
    discountPercent: 15,
    stock: 4,
    isFeatured: false,
    isTrending: false,
    salesCount: 103,
    description: 'All-terrain Vibram-soled trail boots with waterproof breathable membrane and reinforced toe cap.',
    images: [
      'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Outsole: 'Vibram Megagrip',
      Membrane: 'Waterproof Breathable',
      Weight: '430g per boot',
    },
  },

  // Watches & Eyewear (4)
  {
    name: 'Chronos Minimalist Sapphire Chronograph',
    slug: 'chronos-minimalist-sapphire-watch',
    brand: 'Chronos',
    categorySlug: 'watches-eyewear',
    price: 349.00,
    discountPercent: 10,
    stock: 21,
    isFeatured: true,
    isTrending: true,
    salesCount: 198,
    description: '40mm brushed 316L stainless steel wristwatch with anti-reflective sapphire crystal, Japanese solar movement, and quick-release Italian leather strap.',
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      CaseDiameter: '40mm',
      Crystal: 'Domed Sapphire',
      WaterResistance: '10 ATM / 100m',
      Movement: 'Solar Quartz Chronograph',
    },
  },
  {
    name: 'PulseWatch AMOLED Titanium Smartwatch',
    slug: 'pulsewatch-amoled-titanium-smartwatch',
    brand: 'NovaTech',
    categorySlug: 'watches-eyewear',
    price: 279.00,
    discountPercent: 15,
    stock: 30,
    isFeatured: true,
    isTrending: true,
    salesCount: 264,
    description: 'Grade-5 titanium fitness and notification smartwatch with dual-frequency GPS, ECG heart-rate monitoring, and 14-day battery life.',
    images: [
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Display: '1.43" Always-On AMOLED',
      Case: 'Titanium Alloy',
      Battery: 'Up to 14 Days',
      Sensors: 'ECG, SpO2, Dual-Band GPS',
    },
  },
  {
    name: 'Solstice Polarized Acetate Sunglasses',
    slug: 'solstice-polarized-acetate-sunglasses',
    brand: 'OptikStudio',
    categorySlug: 'watches-eyewear',
    price: 129.00,
    discountPercent: 20,
    stock: 39,
    isFeatured: false,
    isTrending: false,
    salesCount: 145,
    description: 'Hand-finished bio-acetate frames paired with UV400 polarized Carl Zeiss nylon lenses and five-barrel hinges.',
    images: [
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      FrameMaterial: 'Mazzucchelli Bio-Acetate',
      Lenses: 'Polarized UV400',
      Fit: 'Medium (50-21-145mm)',
    },
  },
  {
    name: 'BlueShield Titanium Optical Glasses',
    slug: 'blueshield-titanium-optical-glasses',
    brand: 'OptikStudio',
    categorySlug: 'watches-eyewear',
    price: 99.00,
    discountPercent: 0,
    stock: 48,
    isFeatured: false,
    isTrending: false,
    salesCount: 121,
    description: 'Ultra-light 14g Japanese beta-titanium eyeglasses with anti-fatigue blue-light filtering coated lenses.',
    images: [
      'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      FrameWeight: '14g',
      Material: 'Beta-Titanium',
      Coating: 'Anti-Reflective & Blue-Light Filter',
    },
  },

  // Home & Kitchen (4)
  {
    name: 'BaristaPro Precision Espresso Machine',
    slug: 'baristapro-precision-espresso-machine',
    brand: 'KansoLiving',
    categorySlug: 'home-kitchen',
    price: 499.00,
    discountPercent: 10,
    stock: 11,
    isFeatured: true,
    isTrending: true,
    salesCount: 158,
    description: 'PID temperature-controlled stainless steel espresso machine with 15-bar Italian pump, commercial 58mm portafilter, and microfoam steam wand.',
    images: [
      'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      PumpPressure: '15 Bar PID Regulated',
      Portafilter: '58mm Commercial Stainless',
      WaterTank: '2.0 Liter Removable',
    },
  },
  {
    name: 'Kanso Matte Ceramic Pour-Over Kettle',
    slug: 'kanso-ceramic-pour-over-kettle',
    brand: 'KansoLiving',
    categorySlug: 'home-kitchen',
    price: 84.00,
    discountPercent: 15,
    stock: 36,
    isFeatured: false,
    isTrending: false,
    salesCount: 230,
    description: 'Variable-temperature electric gooseneck kettle with walnut handle accent, real-time brew stopwatch, and 60-minute hold mode.',
    images: [
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Capacity: '900ml',
      TempRange: '40°C - 100°C (1° increments)',
      Power: '1200W Fast Boil',
    },
  },
  {
    name: 'Nordic Stoneware 12-Piece Dinnerware Set',
    slug: 'nordic-stoneware-dinnerware-set',
    brand: 'KansoLiving',
    categorySlug: 'home-kitchen',
    price: 115.00,
    discountPercent: 10,
    stock: 25,
    isFeatured: false,
    isTrending: false,
    salesCount: 140,
    description: 'Kiln-fired matte speckled stoneware plates and bowls crafted for everyday durability—dishwasher, microwave, and oven safe.',
    images: [
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Pieces: '4 Dinner Plates, 4 Side Plates, 4 Bowls',
      Material: 'High-Fired Stoneware',
      Care: 'Dishwasher & Microwave Safe',
    },
  },
  {
    name: 'Arc Minimalist Wireless Charging Desk Lamp',
    slug: 'arc-wireless-charging-desk-lamp',
    brand: 'LuminaHome',
    categorySlug: 'home-kitchen',
    price: 76.00,
    discountPercent: 5,
    stock: 33,
    isFeatured: false,
    isTrending: false,
    salesCount: 175,
    description: 'Flicker-free CRI 95 architectural task lamp with stepless touch dimming and integrated 15W Qi magnetic phone pad.',
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      CRI: '95+ Eye-Care LED',
      WirelessCharger: '15W Qi Fast Charge',
      Finish: 'Matte Obsidian Aluminum',
    },
  },

  // Beauty & Personal Care (4)
  {
    name: 'Botanica Vitamin C + Hyaluronic Glow Serum',
    slug: 'botanica-vitamin-c-glow-serum',
    brand: 'BotanicaPure',
    categorySlug: 'beauty-personal-care',
    price: 54.00,
    discountPercent: 10,
    stock: 72,
    isFeatured: true,
    isTrending: true,
    salesCount: 380,
    description: 'Clinically tested 15% stabilized L-Ascorbic acid and triple-weight hyaluronic serum formulated to brighten tone and lock in 48-hour hydration.',
    images: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Volume: '30 ml / 1.0 fl oz',
      KeyActives: '15% Vitamin C, Hyaluronic Acid, Ferulic Acid',
      Formulation: 'Vegan, Fragrance-Free, Dermatologist Tested',
    },
  },
  {
    name: 'SonicPure Silicone Facial Cleansing Brush',
    slug: 'sonicpure-silicone-cleansing-brush',
    brand: 'BotanicaPure',
    categorySlug: 'beauty-personal-care',
    price: 89.00,
    discountPercent: 15,
    stock: 29,
    isFeatured: false,
    isTrending: false,
    salesCount: 152,
    description: '8000 T-sonic pulsations per minute through medical-grade antibacterial silicone touchpoints for deep yet gentle daily exfoliation.',
    images: [
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Waterproof: 'IPX7 Fully Submersible',
      Battery: 'Up to 180 Uses per Charge',
      Material: 'Medical-Grade Silicone',
    },
  },
  {
    name: 'VelvetHydra Barrier Repair Night Cream',
    slug: 'velvethydra-barrier-repair-cream',
    brand: 'BotanicaPure',
    categorySlug: 'beauty-personal-care',
    price: 62.00,
    discountPercent: 0,
    stock: 60,
    isFeatured: false,
    isTrending: false,
    salesCount: 215,
    description: 'Ceramide-rich overnight recovery moisturizer infused with squalane and niacinamide to restore skin elasticity.',
    images: [
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Volume: '50 ml / 1.7 fl oz',
      SkinType: 'All Skin Types including Sensitive',
    },
  },
  {
    name: 'Precision Titanium Beard & Hair Trimmer',
    slug: 'precision-titanium-trimmer',
    brand: 'GroomLab',
    categorySlug: 'beauty-personal-care',
    price: 78.00,
    discountPercent: 20,
    stock: 8,
    isFeatured: false,
    isTrending: false,
    salesCount: 244,
    description: 'Self-sharpening titanium-coated T-blade trimmer with 20 precision length settings, LED battery display, and travel pouch.',
    images: [
      'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=80',
    ],
    specifications: {
      Runtime: '120 Minutes',
      Charging: 'USB-C Fast Charge',
      Washable: '100% Waterproof',
    },
  },
];

async function main() {
  console.log('Seeding NOVACART PostgreSQL database...');

  // Clean existing records in reverse dependency order for clean re-seeding
  await prisma.review.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.address.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.newsletterSubscription.deleteMany();
  await prisma.user.deleteMany();

  // Create Users
  const adminPasswordHash = await bcrypt.hash('Admin@123456', 10);
  const customerPasswordHash = await bcrypt.hash('Customer@123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Vikram Mehta (Admin)',
      email: 'admin@novacart.com',
      phone: '+91 98765 00001',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      isActive: true,
    },
  });

  const customer1 = await prisma.user.create({
    data: {
      name: 'Aarav Sharma',
      email: 'aarav@example.com',
      phone: '+91 98765 11111',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      isActive: true,
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      name: 'Priya Nair',
      email: 'priya@example.com',
      phone: '+91 98765 22222',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      isActive: true,
    },
  });

  const customer3 = await prisma.user.create({
    data: {
      name: 'Rahul Verma',
      email: 'rahul@example.com',
      phone: '+91 98765 33333',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      isActive: true,
    },
  });

  // Create Addresses
  await prisma.address.createMany({
    data: [
      {
        userId: customer1.id,
        fullName: 'Aarav Sharma',
        phone: '+91 98765 11111',
        street: '42 Indiranagar 100 Feet Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
        country: 'India',
        isDefault: true,
      },
      {
        userId: customer2.id,
        fullName: 'Priya Nair',
        phone: '+91 98765 22222',
        street: '18 Marine Drive',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400020',
        country: 'India',
        isDefault: true,
      },
      {
        userId: customer3.id,
        fullName: 'Rahul Verma',
        phone: '+91 98765 33333',
        street: '74 Connaught Place',
        city: 'New Delhi',
        state: 'Delhi',
        postalCode: '110001',
        country: 'India',
        isDefault: true,
      },
    ],
  });

  // Create Categories
  const categoryMap = {};
  for (const cat of CATEGORIES) {
    const created = await prisma.category.create({ data: cat });
    categoryMap[cat.slug] = created;
  }

  // Create Products
  const createdProducts = [];
  for (const item of PRODUCTS_DATA) {
    const { categorySlug, ...rest } = item;
    const product = await prisma.product.create({
      data: {
        ...rest,
        categoryId: categoryMap[categorySlug].id,
      },
    });
    createdProducts.push(product);
  }

  // Create Reviews and update avgRating / reviewCount
  const sampleReviews = [
    {
      userId: customer1.id,
      productId: createdProducts[0].id,
      rating: 5,
      title: 'Incredible ANC and build quality',
      comment: 'Crystal clear mids and effortless active noise cancellation on flights. Comfort lasts all day.',
    },
    {
      userId: customer2.id,
      productId: createdProducts[0].id,
      rating: 5,
      title: 'Worth every penny',
      comment: 'Multipoint switching between my laptop and phone works seamlessly.',
    },
    {
      userId: customer1.id,
      productId: createdProducts[4].id,
      rating: 5,
      title: 'Blazing fast and whisper silent',
      comment: 'The 120Hz display is razor sharp and battery easily survives two full workdays.',
    },
    {
      userId: customer3.id,
      productId: createdProducts[5].id,
      rating: 4,
      title: 'Thocky typing experience',
      comment: 'Love the gasket mount feel and rotary knob. Bluetooth wakes up instantly.',
    },
    {
      userId: customer2.id,
      productId: createdProducts[16].id,
      rating: 5,
      title: 'Best marathon training shoe',
      comment: 'Super light and responsive energy return on 15km morning runs.',
    },
    {
      userId: customer3.id,
      productId: createdProducts[20].id,
      rating: 5,
      title: 'Understated luxury watch',
      comment: 'Sapphire glass looks pristine after months of daily wear.',
    },
  ];

  for (const rev of sampleReviews) {
    await prisma.review.create({ data: rev });
  }

  // Recalculate product ratings from created reviews
  const reviewedIds = [...new Set(sampleReviews.map((r) => r.productId))];
  for (const pid of reviewedIds) {
    const revs = await prisma.review.findMany({ where: { productId: pid } });
    const avg = revs.reduce((acc, r) => acc + r.rating, 0) / revs.length;
    await prisma.product.update({
      where: { id: pid },
      data: { avgRating: Number(avg.toFixed(2)), reviewCount: revs.length },
    });
  }

  // Give remaining products realistic baseline ratings so sorting by best-rated works naturally
  for (const p of createdProducts) {
    if (!reviewedIds.includes(p.id)) {
      await prisma.product.update({
        where: { id: p.id },
        data: {
          avgRating: Number((4.1 + (p.salesCount % 9) * 0.1).toFixed(2)),
          reviewCount: 4 + (p.salesCount % 15),
        },
      });
    }
  }

  // Helper to create sample orders
  const now = new Date();
  const daysAgo = (d) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  const sampleOrders = [
    {
      orderNumber: 'NC-2026-1001',
      userId: customer1.id,
      status: 'DELIVERED',
      createdAt: daysAgo(12),
      method: 'SIMULATED_ONLINE',
      paymentStatus: 'PAID',
      items: [
        { product: createdProducts[0], qty: 1 },
        { product: createdProducts[5], qty: 1 },
      ],
      shipping: {
        shippingName: 'Aarav Sharma',
        shippingPhone: '+91 98765 11111',
        shippingAddress: '42 Indiranagar 100 Feet Road',
        shippingCity: 'Bengaluru',
        shippingState: 'Karnataka',
        shippingPostalCode: '560038',
      },
      history: ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'],
    },
    {
      orderNumber: 'NC-2026-1002',
      userId: customer2.id,
      status: 'OUT_FOR_DELIVERY',
      createdAt: daysAgo(4),
      method: 'SIMULATED_ONLINE',
      paymentStatus: 'PAID',
      items: [{ product: createdProducts[4], qty: 1 }],
      shipping: {
        shippingName: 'Priya Nair',
        shippingPhone: '+91 98765 22222',
        shippingAddress: '18 Marine Drive',
        shippingCity: 'Mumbai',
        shippingState: 'Maharashtra',
        shippingPostalCode: '400020',
      },
      history: ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY'],
    },
    {
      orderNumber: 'NC-2026-1003',
      userId: customer3.id,
      status: 'SHIPPED',
      createdAt: daysAgo(3),
      method: 'COD',
      paymentStatus: 'PENDING',
      items: [
        { product: createdProducts[16], qty: 1 },
        { product: createdProducts[13], qty: 2 },
      ],
      shipping: {
        shippingName: 'Rahul Verma',
        shippingPhone: '+91 98765 33333',
        shippingAddress: '74 Connaught Place',
        shippingCity: 'New Delhi',
        shippingState: 'Delhi',
        shippingPostalCode: '110001',
      },
      history: ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED'],
    },
    {
      orderNumber: 'NC-2026-1004',
      userId: customer1.id,
      status: 'PROCESSING',
      createdAt: daysAgo(1),
      method: 'SIMULATED_ONLINE',
      paymentStatus: 'PAID',
      items: [{ product: createdProducts[20], qty: 1 }],
      shipping: {
        shippingName: 'Aarav Sharma',
        shippingPhone: '+91 98765 11111',
        shippingAddress: '42 Indiranagar 100 Feet Road',
        shippingCity: 'Bengaluru',
        shippingState: 'Karnataka',
        shippingPostalCode: '560038',
      },
      history: ['PLACED', 'CONFIRMED', 'PROCESSING'],
    },
    {
      orderNumber: 'NC-2026-1005',
      userId: customer2.id,
      status: 'PLACED',
      createdAt: daysAgo(0),
      method: 'COD',
      paymentStatus: 'PENDING',
      items: [{ product: createdProducts[24], qty: 1 }],
      shipping: {
        shippingName: 'Priya Nair',
        shippingPhone: '+91 98765 22222',
        shippingAddress: '18 Marine Drive',
        shippingCity: 'Mumbai',
        shippingState: 'Maharashtra',
        shippingPostalCode: '400020',
      },
      history: ['PLACED'],
    },
  ];

  for (const ord of sampleOrders) {
    let subtotal = 0;
    let discountAmount = 0;
    const orderItemsData = ord.items.map(({ product, qty }) => {
      const unitPrice = Number(product.price);
      const discPct = Number(product.discountPercent);
      const discPerUnit = Number(((unitPrice * discPct) / 100).toFixed(2));
      const finalUnit = Number((unitPrice - discPerUnit).toFixed(2));
      const lineTotal = Number((finalUnit * qty).toFixed(2));
      subtotal += unitPrice * qty;
      discountAmount += discPerUnit * qty;
      return {
        productId: product.id,
        productName: product.name,
        productImage: product.images[0] || null,
        unitPrice,
        discountPercent: discPct,
        finalUnitPrice: finalUnit,
        quantity: qty,
        lineTotal,
      };
    });

    const netAmount = subtotal - discountAmount;
    const shippingFee = netAmount >= 100 ? 0 : 9.99;
    const totalAmount = Number((netAmount + shippingFee).toFixed(2));

    const statusHistory = ord.history.map((s, idx) => ({
      status: s,
      timestamp: new Date(ord.createdAt.getTime() + idx * 6 * 60 * 60 * 1000).toISOString(),
      note: `Order marked as ${s.replaceAll('_', ' ')}`,
    }));

    await prisma.order.create({
      data: {
        orderNumber: ord.orderNumber,
        userId: ord.userId,
        status: ord.status,
        subtotal: Number(subtotal.toFixed(2)),
        discountAmount: Number(discountAmount.toFixed(2)),
        shippingFee,
        totalAmount,
        ...ord.shipping,
        statusHistory,
        createdAt: ord.createdAt,
        items: { create: orderItemsData },
        payment: {
          create: {
            method: ord.method,
            status: ord.paymentStatus,
            amount: totalAmount,
            transactionRef:
              ord.method === 'SIMULATED_ONLINE'
                ? `SIM-${ord.orderNumber}`
                : null,
            paidAt: ord.paymentStatus === 'PAID' ? ord.createdAt : null,
          },
        },
      },
    });
  }

  // Create an initial Cart for Aarav
  await prisma.cart.create({
    data: {
      userId: customer1.id,
      items: {
        create: [
          { productId: createdProducts[1].id, quantity: 1 },
          { productId: createdProducts[28].id, quantity: 2 },
        ],
      },
    },
  });

  await prisma.newsletterSubscription.createMany({
    data: [
      { email: 'aarav@example.com' },
      { email: 'design.insider@novacart.com' },
    ],
  });

  console.log(`Seeded ${CATEGORIES.length} categories, ${createdProducts.length} products, 4 users, and ${sampleOrders.length} orders.`);
  console.log(`Admin login: ${admin.email} | Customer login: ${customer1.email}`);
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
