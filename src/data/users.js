// Mock users (no backend). New accounts created on the Register page are
// added to React state and persisted in localStorage.

const day = 86400000
const daysAgo = (n) => new Date(Date.now() - n * day).toISOString()

export const initialUsers = [
  {
    id: 'u1',
    name: 'Sara El Idrissi',
    email: 'demo@readora.com',
    password: 'readora123',
    memberSince: '2025-09-01T00:00:00.000Z',
    favorites: ['pride-and-prejudice', 'the-little-prince', 'dont-make-me-think'],
    orders: [
      {
        id: 'RD-1042',
        date: daysAgo(40),
        items: [
          { bookId: 'frankenstein', qty: 1, unitPrice: 35 },
          { bookId: 'meditations', qty: 1, unitPrice: 39 },
        ],
        subtotal: 74,
        shipping: 0,
        total: 74,
        payment: 'card',
        address: null,
        status: 'Completed',
      },
      {
        id: 'RD-1057',
        date: daysAgo(12),
        items: [
          { bookId: 'clean-code', qty: 1, unitPrice: 349 },
          { bookId: 'sapiens', qty: 1, unitPrice: 159 },
        ],
        subtotal: 508,
        shipping: 0,
        total: 508,
        payment: 'cod',
        address: { fullName: 'Sara El Idrissi', phone: '0612345678', city: 'Laâyoune', line: '12 Avenue Hassan II' },
        status: 'Delivered',
      },
    ],
    progress: { frankenstein: 1, meditations: 0 },
  },
]
