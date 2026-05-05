// components/ProductFilter/ProductFilter.jsx
// Filter: kategori, sort (harga/rating), rentang harga

import { useState } from 'react'
import styles from './ProductFilter.module.css'

const SORT_OPTIONS = [
  { value: 'default',     label: 'Default' },
  { value: 'price_asc',   label: 'Harga: Rendah → Tinggi' },
  { value: 'price_desc',  label: 'Harga: Tinggi → Rendah' },
  { value: 'rating_desc', label: 'Rating Tertinggi' },
  { value: 'rating_asc',  label: 'Rating Terendah' },
]

export default function ProductFilter({ categories, filters, onChange }) {
  const [priceOpen, setPriceOpen] = useState(false)

  const set = (key, val) => onChange({ ...filters, [key]: val })

  const handleMinPrice = (e) => {
    const v = e.target.value === '' ? '' : Number(e.target.value)
    set('minPrice', v)
  }
  const handleMaxPrice = (e) => {
    const v = e.target.value === '' ? '' : Number(e.target.value)
    set('maxPrice', v)
  }

  const hasActiveFilter =
    filters.sortBy !== 'default' ||
    filters.minPrice !== '' ||
    filters.maxPrice !== '' ||
    filters.minRating !== 0

  const reset = () => onChange({
    category : filters.category,
    search   : filters.search,
    sortBy   : 'default',
    minPrice : '',
    maxPrice : '',
    minRating: 0,
  })

  return (
    <div className={styles.bar}>

      {/* ── Kategori tabs ── */}
      <div className={styles.tabs}>
        {['All', ...categories].map(c => (
          <button
            key={c}
            className={`${styles.tab} ${filters.category === c ? styles.tabActive : ''}`}
            onClick={() => set('category', c)}
          >{c}</button>
        ))}
      </div>

      {/* ── Right controls ── */}
      <div className={styles.controls}>

        {/* Search */}
        <div className={styles.searchWrap}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            placeholder="Cari produk…"
            value={filters.search}
            onChange={e => set('search', e.target.value)}
            className={styles.searchInput}
          />
        </div>

        {/* Sort dropdown */}
        <div className={styles.selectWrap}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M7 12h10M11 18h2"/>
          </svg>
          <select
            value={filters.sortBy}
            onChange={e => set('sortBy', e.target.value)}
            className={styles.select}
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Rentang harga toggle */}
        <button
          className={`${styles.priceToggle} ${priceOpen ? styles.priceToggleActive : ''} ${(filters.minPrice !== '' || filters.maxPrice !== '') ? styles.priceToggleHasValue : ''}`}
          onClick={() => setPriceOpen(p => !p)}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
          </svg>
          Rentang Harga
          {(filters.minPrice !== '' || filters.maxPrice !== '') && (
            <span className={styles.dot} />
          )}
        </button>

        {/* Rating min filter */}
        <div className={styles.ratingWrap}>
          <span className={styles.ratingLabel}>Min ⭐</span>
          {[0,1,2,3,4,5].map(n => (
            <button
              key={n}
              className={`${styles.ratingBtn} ${filters.minRating === n ? styles.ratingBtnActive : ''}`}
              onClick={() => set('minRating', n)}
            >
              {n === 0 ? 'All' : n}
            </button>
          ))}
        </div>

        {/* Reset */}
        {hasActiveFilter && (
          <button className={styles.resetBtn} onClick={reset}>
            ↺ Reset
          </button>
        )}
      </div>

      {/* ── Price range panel ── */}
      {priceOpen && (
        <div className={styles.pricePanel}>
          <span className={styles.pricePanelLabel}>Rentang Harga (Rp)</span>
          <div className={styles.priceInputs}>
            <input
              type="number"
              placeholder="Min (contoh: 10000)"
              value={filters.minPrice}
              onChange={handleMinPrice}
              className={styles.priceInput}
              min={0}
            />
            <span className={styles.priceDash}>—</span>
            <input
              type="number"
              placeholder="Max (contoh: 50000)"
              value={filters.maxPrice}
              onChange={handleMaxPrice}
              className={styles.priceInput}
              min={0}
            />
          </div>
          {/* Quick preset buttons */}
          <div className={styles.pricePresets}>
            {[
              { label: '< Rp 15rb',  min: '',    max: 15000  },
              { label: 'Rp 15–30rb', min: 15000, max: 30000  },
              { label: 'Rp 30–50rb', min: 30000, max: 50000  },
              { label: '> Rp 50rb',  min: 50000, max: ''     },
            ].map(p => (
              <button
                key={p.label}
                className={`${styles.preset} ${filters.minPrice === p.min && filters.maxPrice === p.max ? styles.presetActive : ''}`}
                onClick={() => onChange({ ...filters, minPrice: p.min, maxPrice: p.max })}
              >{p.label}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}