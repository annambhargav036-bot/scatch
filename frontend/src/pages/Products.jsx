
import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import { getProducts } from '../services/api'

function Products() {
  const [products, setProducts] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch products from backend.
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getProducts()

        setProducts(data.products || [])
      } catch (error) {
        console.error('Product fetching error:', error)
        setError('Unable to load products. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  // Generate categories from actual database products.
  const categories = [
    'All',
    ...new Set(
      products
        .map((product) => product.category)
        .filter(Boolean)
    )
  ]

  // Search and category filtering.
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory =
      selectedCategory === 'All' ||
      product.category === selectedCategory

    return matchesSearch && matchesCategory
  })

  return (
    <>
      <Navbar />

      <main className="products-page">

        <section className="products-header">
          <h1>Our Collection</h1>
          <p>Discover bags that complement your style.</p>
        </section>

        <section className="products-controls">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </section>

        <section className="products-grid">

          {loading && <p>Loading products...</p>}

          {error && <p style={{ color: 'red' }}>{error}</p>}

          {!loading && !error && filteredProducts.length === 0 && (
            <p>No products found.</p>
          )}

          {!loading && !error && filteredProducts.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
            />
          ))}

        </section>

      </main>

      <Footer />
    </>
  )
}

export default Products
