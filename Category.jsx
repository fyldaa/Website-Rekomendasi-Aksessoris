import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import Navbar from '../../components/Navbar/Navbar'
import Footer from '../../components/Footer/Footer'
import ProductFilter from '../../components/ProductFilter/ProductFilter' // Import komponen filter baru
import styles from './Category.module.css'

const headerLabel = {
  Bracelet: 'Bracelet Collection',
  Necklace: 'Necklace Collection',
  Ring:     'Ring Collection',
}

const categories = ['Bracelet', 'Necklace', 'Ring'];

const formatPrice = (price) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(price);
};

export default function Category() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()

  // Ambil filter dari URL agar saat page direfresh, filter tidak hilang
  const filters = {
    category: searchParams.get('tab') || 'Bracelet',
    search: searchParams.get('search') || '',
    sortBy: searchParams.get('sortBy') || 'default',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: Number(searchParams.get('minRating')) || 0,
  }

  // Fungsi untuk update searchParams (URL) saat filter berubah
  const handleFilterChange = (newFilters) => {
    // Kita petakan 'category' kembali ke parameter 'tab' agar konsisten dengan kodemu
    const params = { 
      ...newFilters, 
      tab: newFilters.category 
    };
    delete params.category; // hapus key category karena sudah diganti 'tab'
    setSearchParams(params);
  }

  // 1. Fetch data dari Backend SETIAP KALI filter berubah
  useEffect(() => {
    setLoading(true);
    
    // Sesuaikan parameter untuk dikirim ke Backend
    const queryApi = new URLSearchParams({
      category: filters.category,
      search: filters.search,
      sortBy: filters.sortBy,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      minRating: filters.minRating
    }).toString();

    fetch(`http://localhost:3001/api/products?${queryApi}`)
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Gagal load produk:", err);
        setLoading(false);
      });
  }, [searchParams]); // Re-fetch jika URL berubah

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.header}>
          <h1>{headerLabel[filters.category]}</h1>
        </div>

        {/* --- KOMPONEN FILTER BARU --- */}
        <div className={styles.filterSection}>
          <ProductFilter 
            categories={categories} 
            filters={filters} 
            onChange={handleFilterChange} 
          />
        </div>

        <div className={styles.gridWrap}>
          {loading ? (
            <div className={styles.loadingContainer}>
              <p>Memuat koleksi dari database...</p>
            </div>
          ) : products.length > 0 ? (
            <div className={styles.grid}>
              {products.map((p, i) => (
                <div key={p.id} className={styles.card} style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className={styles.imgWrap}>
                    {p.image_url ? (
                      <img 
                        src={p.image_url} 
                        alt={p.name} 
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/300x300?text=No+Image' }} 
                      />
                    ) : (
                      <div className={styles.ph}>📦</div>
                    )}
                    {/* Badge Bestseller jika ada */}
                    {p.is_bestseller === 1 && <div className={styles.bestsellerBadge}>Best Seller</div>}
                  </div>

                  <div className={styles.info}>
                    <div className={styles.name}>{p.name}</div>
                    <div className={styles.price}>{formatPrice(p.price)}</div>
                    <div className={styles.ratingRow}>
                      ⭐ {Number(p.avg_rating || 0).toFixed(1)} 
                      <span className={styles.totalReview}>({p.total_reviews})</span>
                    </div>
                    <div className={styles.btnWrap}>
                      <Link to={`/product/${p.id}`} className={styles.btn}>Details</Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <span>🔍</span>
              <p>Produk tidak ditemukan dengan filter tersebut.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}