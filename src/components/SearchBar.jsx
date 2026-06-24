import React, { useState, useEffect } from 'react'

// Search bar with autocomplete dropdown
// When you type a company name, it shows matching tickers
function SearchBar({ onSearch, apiKey }) {
  const [input, setInput] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)

  // This runs every time the user types something
  // It waits 300ms then searches Finnhub for matching companies
  useEffect(() => {
    if (input.trim().length < 2) {
      setSuggestions([])
      return
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://finnhub.io/api/v1/search?q=${input.trim()}&token=${apiKey}`
        )
        const data = await res.json()
        // Finnhub returns { result: [{ symbol, description }] }
        const results = data?.result || []
        setSuggestions(results.slice(0, 5))
      } catch (err) {
        console.log('Search error:', err)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [input, apiKey])

  // When user clicks a suggestion, load that stock
  const handleSelect = (symbol) => {
    setInput('')
    setSuggestions([])
    setShowSuggestions(false)
    onSearch(symbol)
  }

  // When user hits Enter or clicks Search
  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim()) {
      setSuggestions([])
      setShowSuggestions(false)
      onSearch(input.trim().toUpperCase())
    }
  }

  return (
    <div className="search-wrapper">
      <form className="search-bar" onSubmit={handleSubmit}>
        <input
          className="search-input"
          type="text"
          placeholder="Search company or ticker... e.g.: Apple"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            setShowSuggestions(true)
          }}
          onFocus={() => setShowSuggestions(true)}
        />
        <button className="search-btn" type="submit">Search</button>
      </form>

      {/* Dropdown with suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="suggestions-dropdown">
          {suggestions.map((item) => (
            <div
              key={item.symbol}
              className="suggestion-item"
              onClick={() => handleSelect(item.symbol)}
            >
              <span className="suggestion-symbol">{item.symbol}</span>
              <span className="suggestion-name">{item.description}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default SearchBar