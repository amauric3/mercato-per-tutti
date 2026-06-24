import React, { useState, useEffect } from 'react'
import Header from './components/Header.jsx'
import SearchBar from './components/SearchBar.jsx'
import TickerTape from './components/TickerTape.jsx'
import StockCard from './components/StockCard.jsx'
import StockDetail from './components/StockDetail.jsx'
import Footer from './components/Footer.jsx'

// API KEYS 
// Finnhub: stock prices, company info, 
const FINNHUB_KEY = 'd8qrnt9r01quatd8ssigd8qrnt9r01quatd8ssj0'

// Alpha Vantage: company description, 52-week range 
const ALPHA_KEY = '4BL5314ONX67F1KM'

// 16 popular stocks we fetch on page load to find top gainers/losers
const MOVERS_TICKERS = [
  'AAPL', 'TSLA', 'NVDA', 'MSFT', 'AMD', 'META', 'GOOGL', 'AMZN',
  'NFLX', 'BABA', 'COIN', 'PLTR', 'INTC', 'DIS', 'UBER', 'PYPL'
]

function App() {
  // State variables - control what the app shows
  const [view, setView] = useState('grid')        // 'grid' = main page, 'detail' = stock page
  const [gainers, setGainers] = useState([])      // Stocks going up today
  const [losers, setLosers] = useState([])        // Stocks going down today
  const [tickerData, setTickerData] = useState([]) // Data for scrolling top banner
  const [detailData, setDetailData] = useState(null) // All info for clicked stock
  const [loading, setLoading] = useState(true)   // Show spinner while fetching
  const [error, setError] = useState(null)         // Show error if API fails
  const [currencyRates, setCurrencyRates] = useState({}) // USD to EUR/GBP/etc
  const [selectedCurrency, setSelectedCurrency] = useState('USD')

  // Runs ONCE when app first loads - fetches movers and currency rates
  useEffect(() => {
    fetchMovers()
    fetchCurrencyRates()
  }, [])

  // ===== API #3: ExchangeRate-API  
  // Gets conversion rates from USD to other currencies
  const fetchCurrencyRates = async () => {
    try {
      const res = await fetch('https://api.exchangerate-api.com/v4/latest/USD')
      const data = await res.json()
      setCurrencyRates(data.rates || {})
    } catch (err) {
      console.error('Currency error:', err)
    }
  }

  // ===== Fetches 16 stocks, finds top 3 gainers and top 3 losers =====
  const fetchMovers = async () => {
    setLoading(true)
    setError(null)
    const allStocks = []

    // Loop through each ticker and call Finnhub API
    for (const ticker of MOVERS_TICKERS) {
      try {
        const res = await fetch(
          `https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${FINNHUB_KEY}`
        )
        const data = await res.json()
        
        // Check if we got valid data (data.c = current price, data.dp = change %)
        if (data.c && data.dp !== undefined) {
          allStocks.push({
            ticker,
            price: data.c,
            change: data.d,
            changePercent: data.dp
          })
        }
      } catch (err) {
        console.error('Error:', ticker, err)
      }
    }

    // If NO stocks loaded, show error (probably wrong API key)
    if (allStocks.length === 0) {
      setError('ERROR: No data loaded. Check your Finnhub API key in App.jsx line 8.')
      setLoading(false)
      return
    }

    // Sort by biggest change first
    allStocks.sort((a, b) => b.changePercent - a.changePercent)

    // Top 3 that went up
    const topGainers = allStocks.filter(s => s.changePercent > 0).slice(0, 3)
    // Top 3 that went down
    const topLosers = allStocks.filter(s => s.changePercent < 0).slice(-3).reverse()

    setGainers(topGainers)
    setLosers(topLosers)
    setTickerData(allStocks.slice(0, 10)) // First 10 for ticker banner
    setLoading(false)
  }

  // ===== Runs when user clicks a stock card or searches =====
  // Fetches all detail info for that one stock
  const fetchDetail = async (ticker) => {
    setLoading(true)
    setError(null)
    setView('detail')

    try {
      // API #1a: Finnhub - current price, daily change, high/low
      const finnRes = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${FINNHUB_KEY}`
      )
      const finnData = await finnRes.json()

      // API #1b: Finnhub - company profile (name, description, sector)
      const profileRes = await fetch(
        `https://finnhub.io/api/v1/stock/profile2?symbol=${ticker}&token=${FINNHUB_KEY}`
      )
      const profileData = await profileRes.json()

      // API #1c: Finnhub - news from last 30 days
      const today = new Date().toISOString().split('T')[0]
      const lastMonth = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      const newsRes = await fetch(
        `https://finnhub.io/api/v1/company-news?symbol=${ticker}&from=${lastMonth}&to=${today}&token=${FINNHUB_KEY}`
      )
      const newsData = await newsRes.json()

      // API #2: Alpha Vantage - description and 52-week range
      // Wrapped in try-catch because it has strict rate limits (25/day)
      let alphaData = {}
      try {
        const alphaRes = await fetch(
          `https://www.alphavantage.co/query?function=OVERVIEW&symbol=${ticker}&apikey=${ALPHA_KEY}`
        )
        alphaData = await alphaRes.json()
        // If Alpha Vantage returns rate limit message, ignore it
        if (alphaData.Note || alphaData.Information || alphaData['Error Message']) {
          alphaData = {}
        }
      } catch (err) {
        console.log('Alpha Vantage failed:', err)
      }

      const isUp = (finnData.d || 0) >= 0
      // 52-week high/low - from Alpha Vantage if available, else daily high/low
      const yearHigh = parseFloat(alphaData['52WeekHigh']) || finnData.h || null
      const yearLow = parseFloat(alphaData['52WeekLow']) || finnData.l || null

      // Hype Check badge - compares price direction vs 52-week position
      let hypeBadge
      if (yearHigh && yearLow) {
        const position = (finnData.c - yearLow) / (yearHigh - yearLow)
        if (isUp && position > 0.7) hypeBadge = { label: 'Rising Star', emoji: '🚀', color: 'rising' }
        else if (isUp && position <= 0.7) hypeBadge = { label: 'Climbing', emoji: '📈', color: 'rising' }
        else if (!isUp && position < 0.3) hypeBadge = { label: 'On Sale', emoji: '💎', color: 'gem' }
        else hypeBadge = { label: 'Falling', emoji: '🔥', color: 'avoid' }
      } else {
        hypeBadge = isUp
          ? { label: 'Trending Up', emoji: '📈', color: 'rising' }
          : { label: 'Trending Down', emoji: '📉', color: 'avoid' }
      }

      // Clean up news - top 5 headlines only
      const parsedNews = (newsData || []).slice(0, 5).map(item => ({
        headline: item.headline,
        source: item.source,
        url: item.url,
        summary: item.summary
      }))

      // Store all data for the detail page
      setDetailData({
        quote: {
          ticker,
          price: finnData.c,
          change: finnData.d,
          changePercent: finnData.dp,
          yearHigh,
          yearLow
        },
        profile: {
          name: profileData.name || alphaData.Name || ticker,
          description: alphaData.Description || profileData.description || 'No description available.',
          sector: profileData.finnhubIndustry || alphaData.Sector,
          country: profileData.country,
          exchange: profileData.exchange,
          website: profileData.weburl
        },
        news: parsedNews,
        hypeBadge
      })
    } catch (err) {
      setError('Error loading data. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Go back to main page
  const goBack = () => {
    setView('grid')
    setDetailData(null)
  }

  // Convert USD price to selected currency
  const convertPrice = (usdPrice) => {
    if (selectedCurrency === 'USD' || !currencyRates[selectedCurrency]) return usdPrice
    return usdPrice * currencyRates[selectedCurrency]
  }

  // Get currency symbol ($, €, £, etc.)
  const getCurrencySymbol = () => {
    const symbols = { USD: '$', EUR: '€', GBP: '£', JPY: '¥', MXN: '$', CAD: 'C$', AUD: 'A$', CHF: 'Fr' }
    return symbols[selectedCurrency] || '$'
  }

  return (
    <div className="app">
      <Header />
      
      {/* Scrolling ticker only on main page */}
      {view === 'grid' && !loading && tickerData.length > 0 && (
        <TickerTape data={tickerData} />
      )}

      <div className="main-content">
        <SearchBar onSearch={fetchDetail} apiKey={FINNHUB_KEY} />

        {/* Currency dropdown */}
        <div className="currency-selector">
          <label>Currency:</label>
          <select value={selectedCurrency} onChange={(e) => setSelectedCurrency(e.target.value)}>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
            <option value="JPY">JPY (¥)</option>
            <option value="MXN">MXN ($)</option>
            <option value="CAD">CAD (C$)</option>
            <option value="AUD">AUD (A$)</option>
            <option value="CHF">CHF (Fr)</option>
          </select>
        </div>

        {loading && <div className="loading">Loading market data...</div>}
        {error && <div className="error">{error}</div>}

        {/* MAIN PAGE - Grid of gainers and losers */}
        {view === 'grid' && !loading && (
          <>
            <div className="movers-section">
              <h2 className="movers-title">🔥 Top Gainers</h2>
              <div className="stock-grid gainers-grid">
                {gainers.map(stock => (
                  <StockCard
                    key={stock.ticker}
                    ticker={stock.ticker}
                    data={{
                      price: convertPrice(stock.price),
                      change: convertPrice(stock.change),
                      changePercent: stock.changePercent
                    }}
                    currencySymbol={getCurrencySymbol()}
                    onClick={fetchDetail}
                    type="gainer"
                  />
                ))}
              </div>
            </div>

            <div className="movers-section">
              <h2 className="movers-title losers-title">💩 Top Losers</h2>
              <div className="stock-grid losers-grid">
                {losers.map(stock => (
                  <StockCard
                    key={stock.ticker}
                    ticker={stock.ticker}
                    data={{
                      price: convertPrice(stock.price),
                      change: convertPrice(stock.change),
                      changePercent: stock.changePercent
                    }}
                    currencySymbol={getCurrencySymbol()}
                    onClick={fetchDetail}
                    type="loser"
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {/* DETAIL PAGE - Shows when you click a stock */}
        {view === 'detail' && !loading && detailData && (
          <>
            <button className="back-btn" onClick={goBack}>← Back</button>
            <StockDetail 
              data={detailData} 
              currencySymbol={getCurrencySymbol()}
              convertPrice={convertPrice}
              selectedCurrency={selectedCurrency}
            />
          </>
        )}
      </div>
      <Footer />
    </div>
  )
}

export default App