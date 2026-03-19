# Smart-Shelf

A simple web app to help you manage your kitchen pantry and reduce food waste.

## What This App Does

- **Track your food** - Add items with expiry dates
- **See what's expiring** - Red alerts for items expiring in 3 days
- **Get recipe ideas** - AI suggests recipes using your ingredients
- **Reduce waste** - Score shows how well you're using food before it expires

## Quick Start

### 1. Install Node.js
Download and install from [nodejs.org](https://nodejs.org) if you don't have it.

### 2. Run the App
```bash
# Go to the project folder
cd smart-shelf

# Install packages
npm install

# Start the app
npm run dev
```

Open your browser and go to: **http://localhost:5173**

## How to Use

### Add Food Items
1. Type the item name (example: "Milk", "Eggs", "Tomatoes")
2. Add quantity (example: "1 liter", "6 eggs")
3. Pick the expiry date
4. Click "Add to Pantry"

### Manage Your Pantry
- Items are sorted by expiry date (soonest first)
- **Red** = Expires in 3 days or less
- **Yellow** = Expires in 7 days
- **Green** = Expires in more than 7 days
- Click the trash icon to remove eaten/used items

### Get Recipe Ideas
1. Add at least 3-4 items to your pantry
2. Click "Generate Recipes" button
3. The app suggests 3 recipes matching your ingredients
4. No API key needed - works with smart built-in recipe matching

### Check Your Score
- The "Sustainability Score" shows your waste reduction percentage
- Higher score = less food waste
- Green score = you're doing great!

## Your Data

All pantry items are saved in your browser's local storage. They will be there when you come back, but only on this computer and browser.

## Project Files

```
smart-shelf/
├── src/
│   ├── App.jsx          # Main app code
│   └── index.css        # App styles
├── backend/             # Optional backend folder
│   ├── main.py          # FastAPI server (optional)
│   └── requirements.txt # Python packages (optional)
├── package.json         # Node packages
├── README.md            # This file
└── tailwind.config.js   # Style settings
```

## Tools You Need

See `requirements.txt` for the list of tools needed.

## Tips

- Add items as soon as you buy them
- Check red alerts daily and use those items first
- Plan meals around expiring food
- Remove items once you use them to keep your score accurate

## For Developers (Optional)

### Backend Setup (Only if you want real AI later)

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python main.py
```

Then add your Kimi API key to `backend/.env` file.

### Build for Production

```bash
npm run build
```

This creates a `dist/` folder with files ready to upload to any web host.

## License

Free to use for school projects and learning.
