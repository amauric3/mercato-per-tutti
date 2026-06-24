import React from 'react'

// Shows all details when you click a stock:
// Price, Hype badge, 52-week range, Company description, News
function StockDetail({ data, currencySymbol, convertPrice, selectedCurrency }) {
  if (!data) return null

  // Pull all data from the prop
  const { quote, profile, news, hypeBadge } = data
  const isUp = quote.change >= 0

  // Calculate how far current price is from 52-week high
  const distanceFromHigh = quote.yearHigh
    ? ((quote.yearHigh - quote.price) / quote.yearHigh * 100).toFixed(1)
    : null

  return (
    <div className="stock-detail">
      {/* Company name and ticker symbol */}
      <div className="detail-header">
        <h2 className="detail-name">{profile.name || quote.ticker}</h2>
        <span className="detail-ticker">{quote.ticker}</span>
      </div>

      {/* Hype Check badge - shows if stock is Rising Star, On Sale, etc */}
      {hypeBadge && (
        <div className={`hype-badge hype-${hypeBadge.color}`}>
          <span className="hype-emoji">{hypeBadge.emoji}</span>
          <span className="hype-label">{hypeBadge.label}</span>
        </div>
      )}

      {/* Big price and daily change */}
      <div className="detail-price-section">
        <div className="detail-price">{currencySymbol}{convertPrice(quote.price)?.toFixed(2)}</div>
        <div className={`detail-change ${isUp ? 'up' : 'down'}`}>
          {isUp ? '+' : ''}{currencySymbol}{convertPrice(quote.change)?.toFixed(2)} ({isUp ? '+' : ''}{quote.changePercent?.toFixed(2)}%)
        </div>
      </div>

      {/* Note if showing converted currency */}
      {selectedCurrency !== 'USD' && (
        <div className="currency-note">
          <span className="currency-flag">💱</span>
          <span>Converted from USD</span>
        </div>
      )}

      {/* 52-week range slider with green dot */}
      {quote.yearLow && quote.yearHigh && (
        <div className="range-section">
          <div className="range-label">Position in 52-week range</div>
          <div className="range-bar">
            <div className="range-track">
              <div
                className="range-dot"
                style={{
                  left: `${((quote.price - quote.yearLow) / (quote.yearHigh - quote.yearLow)) * 100}%`
                }}
              />
            </div>
            <div className="range-labels">
              <span>Low {currencySymbol}{convertPrice(quote.yearLow)?.toFixed(2)}</span>
              <span>High {currencySymbol}{convertPrice(quote.yearHigh)?.toFixed(2)}</span>
            </div>
          </div>
          {distanceFromHigh && (
            <div className="range-text">
              {distanceFromHigh > 0
                ? `${distanceFromHigh}% below yearly high`
                : 'At yearly high'}
            </div>
          )}
        </div>
      )}

      {/* Company description and info */}
      <div className="profile-section">
        <h3 className="section-title">Company</h3>
        <p className="profile-desc">{profile.description || 'No description available.'}</p>
        <div className="profile-meta">
          {profile.sector && <span className="meta-tag">🏢 {profile.sector}</span>}
          {profile.country && <span className="meta-tag">🌍 {profile.country}</span>}
          {profile.exchange && <span className="meta-tag">📊 {profile.exchange}</span>}
          {profile.website && (
            <a href={profile.website} target="_blank" rel="noopener noreferrer" className="meta-tag" style={{ color: '#5ac53b', textDecoration: 'none' }}>
              🔗 Website
            </a>
          )}
        </div>
      </div>

      {/* News headlines with links */}
      {news && news.length > 0 && (
        <div className="news-section">
          <h3 className="section-title">Recent News</h3>
          <div className="news-list">
            {news.map((item, idx) => (
              <div key={idx} className="news-item">
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="news-headline">
                  {item.headline}
                </a>
                <div className="news-meta">
                  <span className="news-source">📰 {item.source}</span>
                </div>
                {item.summary && <p className="news-summary">{item.summary}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default StockDetail