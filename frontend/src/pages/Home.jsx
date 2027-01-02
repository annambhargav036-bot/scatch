import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'

function Home() {

  // 1. Product data
  const products = [
    {
      id: 1,
      name: "Classic Tote",
      price: 2499,
      description: "Elegant everyday handbag",
      image: "https://placehold.co/400x400?text=Classic+Tote"
    },
    {
      id: 2,
      name: "Urban Shoulder Bag",
      price: 1999,
      description: "Perfect for casual outings",
      image: "https://placehold.co/400x400?text=Shoulder+Bag"
    },
    {
      id: 3,
      name: "Daily Sling",
      price: 1499,
      description: "Compact and stylish design",
      image: "https://placehold.co/400x400?text=Daily+Sling"
    }
  ]

  return (
    <>
      {/* 2. Navbar */}
      <Navbar />

      {/* 3. Hero Section */}
      <main className="home">
        <section className="hero">
          <div className="hero-content">
            <p className="hero-tagline">STYLE THAT SPEAKS</p>

            <h1>
              Carry Style.
              <br />
              Carry Confidence.
            </h1>

            <p className="hero-description">
              Discover our exclusive collection of elegant
              handbags and stylish bags, crafted to complement
              every occasion.
            </p>

            <button className="shop-btn">
              Explore Collection
            </button>
          </div>
        </section>
      </main>

      {/* 4. Product Collection - ADD YOUR CODE HERE */}
      <section className="products-section" id="collections">
        <h2>Our Collection</h2>

        <div className="products-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      </section>

      {/* 5. Footer */}
      <Footer />
    </>
  )
}

export default Home