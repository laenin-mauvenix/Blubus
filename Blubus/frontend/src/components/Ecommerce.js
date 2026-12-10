import React from 'react';
const isMobile = window.innerWidth <= 768;

export default function Ecommerce() {
	const products = [
    {
      id: 1,
      name: "Wireless Headphones",
      category: "Electronics",
      price: "₹2,399",
      oldPrice: "₹2,999",
      rating: "★★★★★",
      reviews: "(128)",
      discount: "-20%",
      image: "/images/product1.jpg"
    },
    {
      id: 2,
      name: "Smart Watch",
      category: "Electronics",
      price: "₹3,499",
      oldPrice: "₹4,099",
      rating: "★★★★★",
      reviews: "(96)",
      discount: "-15%",
      image: "/images/product2.jpg"
    },
    {
      id: 3,
      name: "Premium Running Shoes",
      category: "Fashion",
      price: "₹2,799",
      oldPrice: "₹3,699",
      rating: "★★★★★",
      reviews: "(214)",
      discount: "-25%",
      image: "/images/product3.jpg"
    },
    {
      id: 4,
      name: "Urban Travel Backpack",
      category: "Accessories",
      price: "₹1,499",
      oldPrice: "₹1,699",
      rating: "★★★★☆",
      reviews: "(78)",
      discount: "-10%",
      image: "/images/product4.jpg"
    },
    {
      id: 5,
      name: "Classic Sunglasses",
      category: "Fashion",
      price: "₹899",
      oldPrice: "₹1,299",
      rating: "★★★★★",
      reviews: "(152)",
      discount: "-30%",
      image: "/images/product5.jpg"
    },
    {
      id: 6,
      name: "Bluetooth Speaker",
      category: "Electronics",
      price: "₹1,699",
      oldPrice: "₹2,099",
      rating: "★★★★☆",
      reviews: "(87)",
      discount: "-18%",
      image: "/images/product6.jpg"
    },
    {
      id: 7,
      name: "Premium Leather Wallet",
      category: "Accessories",
      price: "₹749",
      oldPrice: "₹999",
      rating: "★★★★★",
      reviews: "(64)",
      discount: "-22%",
      image: "/images/product7.jpg"
    },
    {
      id: 8,
      name: "Premium Cotton T-Shirt",
      category: "Clothing",
      price: "₹649",
      oldPrice: "₹999",
      rating: "★★★★☆",
      reviews: "(109)",
      discount: "-35%",
      image: "/images/product8.jpg"
    },
    {
      id: 9,
      name: "Premium Coffee Mug",
      category: "Home & Kitchen",
      price: "₹399",
      oldPrice: "₹449",
      rating: "★★★★★",
      reviews: "(53)",
      discount: "-12%",
      image: "/images/product9.jpg"
    },
    {
      id: 10,
      name: "Ultra Slim Laptop",
      category: "Computers",
      price: "₹54,999",
      oldPrice: "₹59,999",
      rating: "★★★★★",
      reviews: "(187)",
      discount: "-8%",
      image: "/images/product10.jpg"
    }
  ];



	
    const styles = {
  shell: {
    minHeight: '100vh',
    backgroundColor: '#f7f8fc',
    width: '100%',
    padding: isMobile ? 12 : 24,
    boxSizing: 'border-box',
    overflowX: 'hidden'
  },

  header: {
    width: '100%',
    minHeight: '70px',
    backgroundColor: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: isMobile ? '12px 15px' : '15px 50px',
    boxSizing: 'border-box',
    borderBottom: '1px solid #eeeeee',
    borderRadius: '10px'
  },

  logo: {
    fontSize: isMobile ? '22px' : '28px',
    fontWeight: '800',
    color: '#171a21'
  },

  logoSpan: {
    color: '#635bff'
  },

  nav: {
    display: isMobile ? 'none' : 'flex',
    gap: '30px',
    alignItems: 'center'
  },

  navLink: {
    color: '#555555',
    textDecoration: 'none',
    fontSize: '15px',
    fontWeight: '500',
    cursor: 'pointer'
  },

  headerIcons: {
    display: 'flex',
    alignItems: 'center',
    gap: isMobile ? 10 : 20,
    fontSize: '20px'
  },

  icon: {
    cursor: 'pointer'
  },


  /* HERO SECTION */

  hero: {
    width: '100%',
    minHeight: isMobile ? '350px' : '430px',
    background: 'linear-gradient(120deg, #eef0ff, #f9f9ff)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: isMobile ? '35px 20px' : '50px 80px',
    boxSizing: 'border-box',
    borderRadius: '15px',
    marginTop: '20px',
    overflow: 'hidden'
  },

  heroContent: {
    width: isMobile ? '100%' : '55%',
    textAlign: isMobile ? 'center' : 'left'
  },

  smallTitle: {
    color: '#635bff',
    fontSize: '13px',
    fontWeight: '700',
    letterSpacing: '2px',
    marginBottom: '15px'
  },

  heroHeading: {
    fontSize: isMobile ? '35px' : '52px',
    lineHeight: '1.1',
    color: '#20232a',
    marginBottom: '20px'
  },

  heroHeadingSpan: {
    color: '#635bff'
  },

  heroText: {
    color: '#666666',
    fontSize: isMobile ? '14px' : '17px',
    lineHeight: '1.6',
    marginBottom: '25px'
  },

  heroButton: {
    backgroundColor: '#635bff',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: isMobile ? '11px 20px' : '14px 28px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer'
  },

  heroImage: {
    width: '40%',
    display: isMobile ? 'none' : 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  },

  heroCircle: {
    width: '280px',
    height: '280px',
    borderRadius: '50%',
    backgroundColor: '#dcd9ff',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '120px'
  },


  /* PRODUCT SECTION */

  productsSection: {
    width: '100%',
    padding: isMobile ? '35px 5px' : '60px 20px',
    boxSizing: 'border-box'
  },

  sectionHeading: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: '30px'
  },

  collectionTitle: {
    color: '#635bff',
    fontSize: '12px',
    fontWeight: '700',
    letterSpacing: '2px',
    marginBottom: '8px'
  },

  sectionTitle: {
    fontSize: isMobile ? '25px' : '32px',
    color: '#20232a',
    margin: '0'
  },

  viewAll: {
    color: '#635bff',
    fontSize: '14px',
    fontWeight: '700',
    textDecoration: 'none'
  },


  /* PRODUCT GRID */

  productGrid: {
    display: 'grid',
    gridTemplateColumns: isMobile
      ? '1fr'
      : 'repeat(4, 1fr)',
    gap: isMobile ? 15 : 25
  },


  /* PRODUCT CARD */

  productCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #eeeeee',
    borderRadius: '14px',
    overflow: 'hidden',
    boxShadow: '0 5px 20px rgba(0,0,0,0.04)'
  },

  productImageContainer: {
    width: '100%',
    height: isMobile ? '250px' : '230px',
    backgroundColor: '#f1f2f7',
    position: 'relative',
    overflow: 'hidden'
  },

  productImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },

  discount: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    backgroundColor: '#635bff',
    color: '#ffffff',
    padding: '6px 9px',
    borderRadius: '5px',
    fontSize: '11px',
    fontWeight: '700'
  },

  heart: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    width: '35px',
    height: '35px',
    borderRadius: '50%',
    backgroundColor: '#ffffff',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '19px',
    cursor: 'pointer',
    boxShadow: '0 3px 10px rgba(0,0,0,0.1)'
  },


  /* PRODUCT DETAILS */

  productInfo: {
    padding: isMobile ? '15px' : '20px'
  },

  category: {
    color: '#999999',
    fontSize: '12px',
    marginBottom: '7px'
  },

  productName: {
    fontSize: '17px',
    color: '#20232a',
    marginBottom: '10px',
    minHeight: '20px'
  },

  rating: {
    color: '#ffb400',
    fontSize: '14px',
    marginBottom: '12px'
  },

  ratingCount: {
    color: '#999999',
    fontSize: '12px'
  },

  priceRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '15px'
  },

  price: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#20232a'
  },

  oldPrice: {
    color: '#aaaaaa',
    fontSize: '13px',
    textDecoration: 'line-through'
  },

  cartButton: {
    width: '100%',
    padding: '11px',
    border: 'none',
    borderRadius: '7px',
    backgroundColor: '#f0efff',
    color: '#635bff',
    fontWeight: '700',
    cursor: 'pointer',
    fontSize: '14px'
  },


  /* FOOTER */

  footer: {
    width: '100%',
    backgroundColor: '#171923',
    color: '#ffffff',
    padding: isMobile ? '25px 15px' : '30px 50px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: isMobile ? 'column' : 'row',
    gap: isMobile ? '15px' : '0',
    boxSizing: 'border-box',
    borderRadius: '10px'
  },

  footerLogo: {
    fontSize: '22px',
    fontWeight: '700'
  },

  footerText: {
    color: '#aaaaaa',
    fontSize: '13px'
  },

  footerLinks: {
    display: 'flex',
    gap: '20px'
  },

  footerLink: {
    color: '#aaaaaa',
    fontSize: '13px',
    textDecoration: 'none'
  }
};
    return (
         <div style={styles.shell}>

      {/* ================= HEADER ================= */}

      <header style={styles.header}>

        <div style={styles.logo}>
          Shop
          <span style={styles.logoSpan}>
            Ease
          </span>
        </div>


        <nav style={styles.nav}>

          <a style={styles.navLink}>
            Home
          </a>

          <a style={styles.navLink}>
            Products
          </a>

          <a style={styles.navLink}>
            Categories
          </a>

          <a style={styles.navLink}>
            Offers
          </a>

          <a style={styles.navLink}>
            Contact
          </a>

        </nav>


        <div style={styles.headerIcons}>

          <span style={styles.icon}>
            🔍
          </span>

          <span style={styles.icon}>
            ♡
          </span>

          <span style={styles.icon}>
            🛒
          </span>

        </div>

      </header>


      {/* ================= HERO ================= */}

      <section style={styles.hero}>

        <div style={styles.heroContent}>

          <p style={styles.smallTitle}>
            WELCOME TO SHOPEASE
          </p>

          <h1 style={styles.heroHeading}>

            Discover Products
            <br />

            You'll{" "}

            <span style={styles.heroHeadingSpan}>
              Love
            </span>

          </h1>

          <p style={styles.heroText}>

            Explore our latest collection of
            premium products at amazing prices.

          </p>

          <button style={styles.heroButton}>
            Shop Now →
          </button>

        </div>


        <div style={styles.heroImage}>

          <div style={styles.heroCircle}>
            🛍️
          </div>

        </div>

      </section>


      {/* ================= PRODUCTS ================= */}

      <section style={styles.productsSection}>

        <div style={styles.sectionHeading}>

          <div>

            <p style={styles.collectionTitle}>
              OUR COLLECTION
            </p>

            <h2 style={styles.sectionTitle}>
              Featured Products
            </h2>

          </div>

          <a style={styles.viewAll}>
            View All →
          </a>

        </div>


        {/* PRODUCT GRID */}

        <div style={styles.productGrid}>

          {products.map((product) => (

            <div
              key={product.id}
              style={styles.productCard}
            >

              {/* IMAGE */}

              <div
                style={
                  styles.productImageContainer
                }
              >

                <img
                  src={product.image}
                  alt={product.name}
                  style={styles.productImage}
                />


                <span style={styles.discount}>
                  {product.discount}
                </span>


                <span style={styles.heart}>
                  ♡
                </span>

              </div>


              {/* DETAILS */}

              <div style={styles.productInfo}>

                <p style={styles.category}>
                  {product.category}
                </p>


                <h3 style={styles.productName}>
                  {product.name}
                </h3>


                <div style={styles.rating}>

                  {product.rating}

                  <span
                    style={styles.ratingCount}
                  >
                    {product.reviews}
                  </span>

                </div>


                <div style={styles.priceRow}>

                  <span style={styles.price}>
                    {product.price}
                  </span>

                  <span style={styles.oldPrice}>
                    {product.oldPrice}
                  </span>

                </div>


                <button
                  style={styles.cartButton}
                  onClick={() =>
                    alert(
                      `${product.name} added to cart`
                    )
                  }
                >
                  Add to Cart
                </button>

              </div>

            </div>

          ))}

        </div>

      </section>


      {/* ================= FOOTER ================= */}

      <footer style={styles.footer}>

        <div style={styles.footerLogo}>

          Shop
          <span style={styles.logoSpan}>
            Ease
          </span>

        </div>


        <p style={styles.footerText}>
          © 2026 ShopEase. All rights reserved.
        </p>


        <div style={styles.footerLinks}>

          <a style={styles.footerLink}>
            Privacy
          </a>

          <a style={styles.footerLink}>
            Terms
          </a>

          <a style={styles.footerLink}>
            Support
          </a>

        </div>

      </footer>

    </div>

  );

}