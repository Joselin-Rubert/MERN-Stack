const BASE_URL = 'https://fakestoreapi.com'
const USD_TO_INR = 83

async function handleResponse(response, errorMessage) {
  if (!response.ok) {
    throw new Error(errorMessage)
  }
  return response.json()
}

function normalizeFakeStoreProduct(product) {
  return {
    id: `fs-${product.id}`,
    title: product.title,
    price: Number((product.price * USD_TO_INR).toFixed(2)),
    description: product.description,
    category: product.category,
    image: product.image,
    rating: {
      rate: product.rating?.rate ?? 0,
      count: product.rating?.count ?? 0,
    },
    source: 'fakestore',
  }
}

function normalizeDummyProduct(product) {
  return {
    id: `dm-${product.id}`,
    title: product.title,
    price: Number((product.price * USD_TO_INR).toFixed(2)),
    description: product.description,
    category: product.category,
    image: product.thumbnail || product.images?.[0] || '',
    rating: {
      rate: Number((product.rating ?? 0).toFixed(1)),
      count: product.reviews?.length ? product.reviews.length * 12 : Math.max(15, Math.round((product.rating ?? 4) * 18)),
    },
    source: 'dummyjson',
  }
}

export async function getProducts() {
  const [fakeStoreResult, dummyResult] = await Promise.allSettled([
    fetch(`${BASE_URL}/products`),
    fetch('https://dummyjson.com/products?limit=100'),
  ])

  let products = []

  if (fakeStoreResult.status === 'fulfilled') {
    const data = await handleResponse(
      fakeStoreResult.value,
      'Failed to fetch products. Please try again.',
    )
    products = products.concat(data.map(normalizeFakeStoreProduct))
  }

  if (dummyResult.status === 'fulfilled' && dummyResult.value.ok) {
    const data = await dummyResult.value.json()
    const extra = Array.isArray(data.products) ? data.products : []
    products = products.concat(extra.map(normalizeDummyProduct))
  }

  // Fallback: try a second DummyJSON page if first request failed
  if (products.length <= 20) {
    try {
      const fallbackRes = await fetch('https://dummyjson.com/products?limit=100&skip=100')
      if (fallbackRes.ok) {
        const fallbackData = await fallbackRes.json()
        const extra = Array.isArray(fallbackData.products) ? fallbackData.products : []
        products = products.concat(extra.map(normalizeDummyProduct))
      }
    } catch {
      // ignore fallback error
    }
  }

  if (products.length === 0) {
    throw new Error('Failed to fetch products. Please try again.')
  }

  return products
}

export async function getProductById(id) {
  const idStr = String(id)

  if (idStr.startsWith('dm-')) {
    const originalId = idStr.replace('dm-', '')
    const response = await fetch(`https://dummyjson.com/products/${originalId}`)
    const data = await handleResponse(response, 'Failed to fetch product details. Please try again.')
    return normalizeDummyProduct(data)
  }

  if (idStr.startsWith('fs-')) {
    const originalId = idStr.replace('fs-', '')
    const response = await fetch(`${BASE_URL}/products/${originalId}`)
    const data = await handleResponse(response, 'Failed to fetch product details. Please try again.')
    return normalizeFakeStoreProduct(data)
  }

  const response = await fetch(`${BASE_URL}/products/${idStr}`)
  const data = await handleResponse(response, 'Failed to fetch product details. Please try again.')
  return normalizeFakeStoreProduct(data)
}

export async function getCategories() {
  const [fakeStoreResult, dummyResult] = await Promise.allSettled([
    fetch(`${BASE_URL}/products/categories`),
    fetch('https://dummyjson.com/products/category-list'),
  ])

  const categories = []

  if (fakeStoreResult.status === 'fulfilled' && fakeStoreResult.value.ok) {
    const data = await fakeStoreResult.value.json()
    if (Array.isArray(data)) categories.push(...data)
  }

  if (dummyResult.status === 'fulfilled' && dummyResult.value.ok) {
    const data = await dummyResult.value.json()
    if (Array.isArray(data)) categories.push(...data)
  }

  return [...new Set(categories)]
}
