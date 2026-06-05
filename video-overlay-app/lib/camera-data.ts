export interface Camera {
  id: string;
  name: string;
  specs: string;
  brand: string;
  image: string;
  logo: string;
}

export interface Lens {
  id: string;
  name: string;
  specs: string;
  brand: string;
  image: string;
  logo: string;
}

export const cameras: Camera[] = [
  {
    id: 'sony-a7r',
    name: 'SONY A7R IV',
    specs: '4K - 60FPS',
    brand: 'SONY',
    image: '/cameras/sony-a7r.png',
    logo: '/logos/sony.svg',
  },
  {
    id: 'canon-r5',
    name: 'CANON EOS R5',
    specs: '8K - 30FPS',
    brand: 'CANON',
    image: '/cameras/canon-r5.svg',
    logo: '/logos/canon.svg',
  },
  {
    id: 'nikon-z9',
    name: 'NIKON Z9',
    specs: '8K - 60FPS',
    brand: 'NIKON',
    image: '/cameras/nikon-z9.svg',
    logo: '/logos/nikon.svg',
  },
];

export const lenses: Lens[] = [
  {
    id: 'sigma-28-105',
    name: 'SIGMA',
    specs: '28-105mm f/2.8',
    brand: 'SIGMA',
    image: '/lenses/sigma-28-105.png',
    logo: '/logos/sigma.svg',
  },
  {
    id: 'sony-24-70',
    name: 'SONY',
    specs: '24-70mm f/2.8 GM',
    brand: 'SONY',
    image: '/lenses/sony-24-70.png',
    logo: '/logos/sony.svg',
  },
  {
    id: 'tamron-70-180',
    name: 'TAMRON',
    specs: '70-180mm f/2.8',
    brand: 'TAMRON',
    image: '/lenses/tamron-70-180.png',
    logo: '/logos/tamron.svg',
  },
];
