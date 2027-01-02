
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

function ProductCard({ product }) {
  const { addToCart } = useCart()

  const productId = product._id || product.id

  return (
    <div className="product-card">
      <Link
        to={`/products/${productId}`}
        className="product-image"
      >
        <img
          src={product.image || 'https://placehold.co/400x400?text=No+Image'}
          alt={product.name}
        />
      </Link>

      <div className="product-info">
        <Link
          to={`/products/${productId}`}
          className="product-title-link"
        >
          <h3>{product.name}</h3>
        </Link>

        <p className="product-description">
          {product.description || 'No description available'}
        </p>

        <div className="product-bottom">
          <span className="product-price">
            ₹{Number(product.price || 0).toLocaleString('en-IN')}
          </span>

          <button
            className="add-cart-btn"
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProductCard
