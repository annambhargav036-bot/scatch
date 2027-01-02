import { useParams, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useCart } from '../context/CartContext'

function ProductDetails() {
  const { id } = useParams()
  const { addToCart } = useCart()

  const products = [
    {
      id: 1,
      name: 'Classic Tote',
      price: 2499,
      category: 'Handbags',
      description: 'Elegant everyday handbag.',
      image: 'https://placehold.co/600x600?text=Classic+Tote'
    },
    {
      id: 2,
      name: 'Urban Shoulder Bag',
      price: 1999,
      category: 'Shoulder Bags',
      description: 'Perfect for casual outings.',
      image: 'https://placehold.co/600x600?text=Shoulder+Bag'
    },
    {
      id: 3,
      name: 'Daily Sling',
      price: 1499,
      category: 'Sling Bags',
      description: 'Compact and stylish design.',
      image: 'https://placehold.co/600x600?text=Daily+Sling'
    },
    {
      id: 4,
      name: 'Luxury Handbag',
      price: 3499,
      category: 'Handbags',
      description: 'Premium design for special occasions.',
      image: 'https://placehold.co/600x600?text=Luxury+Handbag'
    },
    {
      id: 5,
      name: 'Mini Crossbody',
      price: 1799,
      category: 'Sling Bags',
      description: 'Lightweight everyday companion.',
      image: 'https://placehold.co/600x600?text=Crossbody'
    },
    {
      id: 6,
      name: 'Office Shoulder Bag',
      price: 2899,
      category: 'Shoulder Bags',
      description: 'Smart design for work.',
      image: 'https://placehold.co/600x600?text=Office+Bag'
    }
  ]

  const product = products.find(
    (item) => item.id === Number(id)
  )

  if (!product) {
    return (
      <>
        <Navbar />
        <main className="product-not-found">
          <h2>Product not found</h2>
          <Link to="/products">Back to Products</Link>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Navbar />

      <main className="product-details-page">
        <div className="product-details-image">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-details-info">
          <p className="product-category">{product.category}</p>

          <h1>{product.name}</h1>

          <h2>
            ₹{product.price.toLocaleString('en-IN')}
          </h2>

          <p>{product.description}</p>

          <button
            className="add-cart-btn"
            onClick={() => addToCart(product)}
          >
            Add to Cart
          </button>

          <br />
          <br />

          <Link to="/products">
            ← Continue Shopping
          </Link>
        </div>
      </main>

      <Footer />
    </>
  )
}

export default ProductDetails