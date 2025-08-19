// Mock product API. Replace with real HTTP calls when ready.
const MOCK = [
  { id: 'p-1', name: 'Aurora Headphones', price: 129.99, compareAt: 179.99, image: 'https://dummyimage.com/640x480/0ea5e9/001018&text=Aurora', tag: 'Hot' },
  { id: 'p-2', name: 'Nebula Backpack', price: 89.5, image: 'https://dummyimage.com/640x480/22d3ee/001018&text=Nebula', tag: 'New' },
  { id: 'p-3', name: 'Luna Lamp', price: 49.0, image: 'https://dummyimage.com/640x480/06b6d4/001018&text=Luna' },
  { id: 'p-4', name: 'Orion Jacket', price: 199.0, compareAt: 239.0, image: 'https://dummyimage.com/640x480/0891b2/001018&text=Orion' },
  { id: 'p-5', name: 'Quasar Mug', price: 14.0, image: 'https://dummyimage.com/640x480/155e75/001018&text=Quasar' },
  { id: 'p-6', name: 'Comet Sneakers', price: 139.0, image: 'https://dummyimage.com/640x480/164e63/001018&text=Comet' },
];

export async function getProducts() {
  // simulate network
  await new Promise(r => setTimeout(r, 150));
  return MOCK;
}

export async function getProduct(id) {
  await new Promise(r => setTimeout(r, 100));
  return MOCK.find(p => p.id === id) || null;
}

