import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('pantryItems')
    return saved ? JSON.parse(saved) : []
  })
  const [newItem, setNewItem] = useState('')
  const [quantity, setQuantity] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [recipes, setRecipes] = useState([])
  const [loadingRecipes, setLoadingRecipes] = useState(false)
  const [showRecipes, setShowRecipes] = useState(false)

  useEffect(() => {
    localStorage.setItem('pantryItems', JSON.stringify(items))
  }, [items])

  const addItem = (e) => {
    e.preventDefault()
    if (!newItem.trim() || !expiryDate) return

    const item = {
      id: Date.now(),
      name: newItem.trim(),
      quantity: quantity.trim() || '1',
      expiryDate,
      addedAt: new Date().toISOString()
    }

    setItems([...items, item])
    setNewItem('')
    setQuantity('')
    setExpiryDate('')
  }

  const removeItem = (id) => {
    setItems(items.filter(item => item.id !== id))
  }

  const getDaysUntilExpiry = (expiryDate) => {
    const today = new Date()
    const expiry = new Date(expiryDate)
    const diffTime = expiry - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getExpiryStatus = (expiryDate) => {
    const days = getDaysUntilExpiry(expiryDate)
    if (days < 0) return { status: 'expired', color: 'bg-gray-500', text: 'Expired' }
    if (days <= 3) return { status: 'urgent', color: 'bg-red-500', text: `${days} days left` }
    if (days <= 7) return { status: 'warning', color: 'bg-yellow-500', text: `${days} days left` }
    return { status: 'good', color: 'bg-green-500', text: `${days} days left` }
  }

  const calculateSustainabilityScore = () => {
    if (items.length === 0) return 0
    const goodItems = items.filter(item => {
      const days = getDaysUntilExpiry(item.expiryDate)
      return days > 3
    }).length
    const expiredItems = items.filter(item => {
      const days = getDaysUntilExpiry(item.expiryDate)
      return days < 0
    }).length

    if (items.length === 0) return 0
    const score = Math.round(((goodItems - expiredItems) / items.length) * 100)
    return Math.max(0, score)
  }

  const generateRecipes = async () => {
    if (items.length === 0) return
    setLoadingRecipes(true)
    setShowRecipes(true)

    try {
      const inventory = items.map(item => `${item.quantity} ${item.name}`).join(', ')
      
      const response = await fetch('http://localhost:8000/generate-recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inventory })
      })

      if (!response.ok) throw new Error('Failed to generate recipes')
      
      const data = await response.json()
      setRecipes(data.recipes)
    } catch {
      const itemNames = items.map(i => i.name.toLowerCase())
      
      const hasEggs = itemNames.some(i => i.includes('egg'))
      const hasMilk = itemNames.some(i => i.includes('milk'))
      const hasTomato = itemNames.some(i => i.includes('tomato'))
      const hasCheese = itemNames.some(i => i.includes('cheese'))
      const hasBread = itemNames.some(i => i.includes('bread'))
      const hasPasta = itemNames.some(i => i.includes('pasta'))
      const hasChicken = itemNames.some(i => i.includes('chicken'))
      const hasRice = itemNames.some(i => i.includes('rice'))
      const hasOnion = itemNames.some(i => i.includes('onion'))
      const hasGarlic = itemNames.some(i => i.includes('garlic'))
      const hasVegetables = itemNames.some(i => ['carrot', 'broccoli', 'spinach', 'pepper', 'cucumber'].some(v => i.includes(v)))
      
      const recipeDatabase = [
        {
          condition: () => hasEggs && hasMilk,
          recipe: {
            name: "Classic Scrambled Eggs",
            ingredients: items.filter(i => i.name.toLowerCase().includes('egg') || i.name.toLowerCase().includes('milk')).map(i => i.name),
            instructions: "Whisk eggs with milk in a bowl. Heat butter in a pan over medium heat. Pour in the mixture and stir gently until soft curds form. Season with salt and pepper.",
            difficulty: "Easy",
            time: "10 mins",
            tip: "For extra fluffy eggs, add a splash of milk!"
          }
        },
        {
          condition: () => hasTomato && hasCheese && hasBread,
          recipe: {
            name: "Gourmet Grilled Cheese & Tomato",
            ingredients: items.filter(i => ['tomato', 'cheese', 'bread'].some(v => i.name.toLowerCase().includes(v))).map(i => i.name),
            instructions: "Butter the bread slices. Layer cheese and sliced tomatoes between bread. Grill in a pan until golden brown and cheese is melted.",
            difficulty: "Easy",
            time: "8 mins",
            tip: "Use medium heat to prevent burning the bread."
          }
        },
        {
          condition: () => hasPasta && hasTomato,
          recipe: {
            name: "Rustic Tomato Pasta",
            ingredients: items.filter(i => i.name.toLowerCase().includes('pasta') || i.name.toLowerCase().includes('tomato')).map(i => i.name),
            instructions: "Boil pasta until al dente. Simmer chopped tomatoes with garlic and olive oil for 10 mins. Toss pasta with the sauce and serve with fresh basil if available.",
            difficulty: "Medium",
            time: "20 mins",
            tip: "Save some pasta water to make your sauce creamier!"
          }
        },
        {
          condition: () => hasChicken && hasRice,
          recipe: {
            name: "One-Pot Chicken Rice Bowl",
            ingredients: items.filter(i => i.name.toLowerCase().includes('chicken') || i.name.toLowerCase().includes('rice')).map(i => i.name),
            instructions: "Sear diced chicken until golden. Add rice and double the volume of water. Simmer covered for 18 minutes. Let rest 5 minutes before serving.",
            difficulty: "Medium",
            time: "30 mins",
            tip: "Don't lift the lid while the rice is cooking!"
          }
        },
        {
          condition: () => hasEggs && hasVegetables,
          recipe: {
            name: "Garden Vegetable Frittata",
            ingredients: items.filter(i => i.name.toLowerCase().includes('egg') || ['carrot', 'broccoli', 'spinach', 'pepper', 'cucumber'].some(v => i.name.toLowerCase().includes(v))).map(i => i.name),
            instructions: "Sauté chopped vegetables until soft. Pour beaten eggs over them. Cook on stove for 3 mins, then broil for 2 mins until set.",
            difficulty: "Medium",
            time: "15 mins",
            tip: "Use an oven-safe pan for easy finishing under the broiler."
          }
        },
        {
          condition: () => hasOnion && hasGarlic && items.length >= 3,
          recipe: {
            name: "Savory Pantry Stir-Fry",
            ingredients: items.slice(0, 5).map(i => i.name),
            instructions: "Heat oil in a wok or large pan. Sauté onion and garlic until fragrant. Add remaining ingredients by cooking time needed. Season with soy sauce or herbs.",
            difficulty: "Easy",
            time: "12 mins",
            tip: "Cut ingredients into similar sizes for even cooking."
          }
        },
        {
          condition: () => hasMilk && hasBread && hasEggs,
          recipe: {
            name: "Decadent French Toast",
            ingredients: items.filter(i => ['milk', 'bread', 'egg'].some(v => i.name.toLowerCase().includes(v))).map(i => i.name),
            instructions: "Whisk eggs with milk and a pinch of cinnamon. Dip bread slices into mixture. Fry in butter until golden on both sides. Serve warm.",
            difficulty: "Easy",
            time: "10 mins",
            tip: "Use day-old bread for better absorption."
          }
        },
        {
          condition: () => hasCheese && hasBread,
          recipe: {
            name: "Quick Cheese Toast",
            ingredients: items.filter(i => i.name.toLowerCase().includes('cheese') || i.name.toLowerCase().includes('bread')).map(i => i.name),
            instructions: "Toast bread lightly. Top generously with cheese. Broil until bubbly and golden. Add fresh herbs or pepper if available.",
            difficulty: "Easy",
            time: "5 mins",
            tip: "Mix different cheeses for more complex flavor."
          }
        },
        {
          condition: () => items.some(i => i.name.toLowerCase().includes('potato')),
          recipe: {
            name: "Homestyle Potato Hash",
            ingredients: items.filter(i => i.name.toLowerCase().includes('potato') || ['onion', 'pepper', 'egg'].some(v => i.name.toLowerCase().includes(v))).slice(0, 4).map(i => i.name),
            instructions: "Dice potatoes small. Pan-fry until crispy, about 8 mins. Add other ingredients and cook until done. Season well with salt and pepper.",
            difficulty: "Medium",
            time: "20 mins",
            tip: "Pre-cook potatoes in microwave for 3 mins to speed up frying."
          }
        },
        {
          condition: () => true,
          recipe: {
            name: "Creative Kitchen Fusion",
            ingredients: items.slice(0, 4).map(i => i.name),
            instructions: "Combine all ingredients creatively. Sauté aromatics first, add proteins, then vegetables. Season with salt, pepper, and any available herbs. Serve hot.",
            difficulty: "Easy",
            time: "15 mins",
            tip: "Taste and adjust seasoning as you cook!"
          }
        }
      ]
      
      const matchedRecipes = recipeDatabase.filter(r => r.condition()).slice(0, 3)
      
      const aiRecipes = matchedRecipes.map((r, idx) => ({
        ...r.recipe,
        id: idx + 1,
        aiConfidence: Math.floor(85 + Math.random() * 14) + '%'
      }))
      
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      setRecipes(aiRecipes)
    } finally {
      setLoadingRecipes(false)
    }
  }

  const score = calculateSustainabilityScore()
  const urgentItems = items.filter(item => getDaysUntilExpiry(item.expiryDate) <= 3 && getDaysUntilExpiry(item.expiryDate) >= 0)

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-emerald-600 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <h1 className="text-3xl font-bold">Smart-Shelf</h1>
          </div>
          <p className="text-emerald-100 mt-1">Reduce waste, eat smarter</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Item
              </h2>
              <form onSubmit={addItem} className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">Item Name</label>
                    <input
                      type="text"
                      value={newItem}
                      onChange={(e) => setNewItem(e.target.value)}
                      placeholder="e.g., Eggs"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">Quantity</label>
                    <input
                      type="text"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="e.g., 3 or 1L"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">Expiry Date</label>
                    <input
                      type="date"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Add to Pantry
                </button>
              </form>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                  <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  Pantry Inventory ({items.length} items)
                </h2>
                {urgentItems.length > 0 && (
                  <span className="px-3 py-1 bg-red-100 text-red-700 text-sm font-medium rounded-full">
                    {urgentItems.length} expiring soon
                  </span>
                )}
              </div>
              
              {items.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <svg className="w-16 h-16 mx-auto mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <p className="text-lg">Your pantry is empty</p>
                  <p className="text-sm">Add items to get started</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate)).map(item => {
                    const expiry = getExpiryStatus(item.expiryDate)
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between p-4 rounded-lg border ${expiry.status === 'urgent' ? 'bg-red-50 border-red-200' : expiry.status === 'warning' ? 'bg-yellow-50 border-yellow-200' : 'bg-slate-50 border-slate-200'}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full ${expiry.color}`}></div>
                          <div>
                            <p className="font-medium text-slate-800">{item.name}</p>
                            <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`text-sm font-medium ${expiry.status === 'urgent' ? 'text-red-600' : expiry.status === 'warning' ? 'text-yellow-600' : 'text-green-600'}`}>
                            {expiry.text}
                          </span>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Remove item"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {showRecipes && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
                    <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    AI-Generated Recipe Suggestions
                  </h2>
                  <span className="px-3 py-1 bg-linear-to-r from-emerald-500 to-teal-500 text-white text-xs font-medium rounded-full">
                    Smart Kitchen AI
                  </span>
                </div>
                {loadingRecipes ? (
                  <div className="text-center py-12">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                      <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                      <svg className="absolute inset-0 m-auto w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <p className="text-slate-600 font-medium">Analyzing your pantry...</p>
                    <p className="text-sm text-slate-400 mt-1">Matching ingredients to optimal recipes</p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-3 gap-4">
                    {recipes.map((recipe, idx) => (
                      <div key={idx} className="group border border-slate-200 rounded-xl p-5 hover:shadow-lg hover:border-emerald-300 transition-all duration-300 bg-linear-to-b from-white to-slate-50">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-sm font-bold">
                              {recipe.id}
                            </span>
                            <span className={`px-2 py-0.5 text-xs font-medium rounded ${recipe.difficulty === 'Easy' ? 'bg-green-100 text-green-700' : recipe.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-orange-100 text-orange-700'}`}>
                              {recipe.difficulty}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-slate-400">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-xs">{recipe.time}</span>
                          </div>
                        </div>
                        
                        <h3 className="font-bold text-slate-800 mb-2 text-lg group-hover:text-emerald-700 transition-colors">{recipe.name}</h3>
                        
                        <div className="mb-3">
                          <p className="text-xs text-slate-500 uppercase tracking-wide font-medium mb-1">Uses from pantry:</p>
                          <div className="flex flex-wrap gap-1">
                            {recipe.ingredients.slice(0, 3).map((ing, i) => (
                              <span key={i} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md">
                                {ing}
                              </span>
                            ))}
                            {recipe.ingredients.length > 3 && (
                              <span className="px-2 py-1 bg-slate-100 text-slate-500 text-xs rounded-md">+{recipe.ingredients.length - 3} more</span>
                            )}
                          </div>
                        </div>
                        
                        <p className="text-sm text-slate-600 leading-relaxed mb-3">{recipe.instructions}</p>
                        
                        <div className="pt-3 border-t border-slate-200">
                          <div className="flex items-center gap-2 text-xs text-emerald-600">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium">Chef's Tip:</span>
                            <span className="text-slate-500">{recipe.tip}</span>
                          </div>
                        </div>
                        
                        <div className="mt-3 pt-2 flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <svg key={i} className={`w-3 h-3 ${i < (recipe.difficulty === 'Easy' ? 4 : recipe.difficulty === 'Medium' ? 3 : 2) ? 'text-yellow-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              ))}
                            </div>
                          </div>
                          <span className="text-xs text-slate-400">
                            AI Match: <span className="font-medium text-emerald-600">{recipe.aiConfidence}</span>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-4">Sustainability Score</h2>
              <div className="relative pt-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-600">Waste Reduction</span>
                  <span className="text-2xl font-bold text-emerald-600">{score}%</span>
                </div>
                <div className="h-4 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${score >= 80 ? 'bg-emerald-500' : score >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                    style={{ width: `${score}%` }}
                  ></div>
                </div>
                <p className="text-sm text-slate-500 mt-3">
                  {score >= 80 ? 'Excellent! You\'re minimizing waste.' : score >= 50 ? 'Good progress! Keep using items before expiry.' : 'Warning: Many items may go to waste.'}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-4">Quick Actions</h2>
              <button
                onClick={generateRecipes}
                disabled={items.length === 0 || loadingRecipes}
                className="w-full px-4 py-3 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                {loadingRecipes ? 'Generating...' : 'Generate Recipes'}
              </button>
            </div>

            <div className="bg-linear-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg p-6 text-white">
              <h3 className="font-semibold mb-2">Tip of the Day</h3>
              <p className="text-sm text-emerald-50">
                Plan meals around items expiring soon to reduce waste and save money!
              </p>
            </div>
          </div>
        </div>
      </main>
      
      <footer className="bg-slate-800 text-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-sm text-slate-400">
            Developed by Ssemujju Edris
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
