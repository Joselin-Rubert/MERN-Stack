# ShopSphere - E-Commerce Storefront (React)

## 1. Project Title
**ShopSphere** — A responsive E-Commerce Storefront built with React.

## 2. Project Overview
ShopSphere is a beginner-friendly e-commerce web application built as a React milestone project. It lets users browse products fetched from the Fake Store API, view product details, search/filter/sort products, and manage a shopping cart. Cart data is stored in `localStorage` so it stays saved after page refresh.

## 3. Problem Statement
Build an online shopping storefront where users can:
- View products dynamically from an API
- Search, filter, and sort products
- View product details
- Add/remove items from a cart and update quantities
- See accurate cart totals

The app must be responsive, use React best practices (hooks, routing, context), and avoid UI libraries or hardcoded product data.

## 4. Objectives
- Practice React fundamentals (components, props, state)
- Use React Router for multi-page navigation
- Manage global state with Context API
- Fetch and display real API data with loading/error handling
- Persist cart data using LocalStorage
- Build a clean, responsive UI using plain CSS

## 5. Features
- Responsive Navbar with mobile menu and live cart count badge
- Home/Products page with:
  - Product cards (image, title, price, rating)
  - Search by product title
  - Filter by category (from API)
  - Sort by price (Low to High / High to Low)
  - Loading and error states
- Product Details page (`/product/:id`) with full info and quantity selector
- Shopping Cart page (`/cart`) with:
  - Quantity increase/decrease
  - Remove item
  - Individual item totals and grand total
  - Clear cart
  - Empty cart message + Continue Shopping link
- 404 Not Found page
- Cart persistence via LocalStorage
- Reusable components and clean folder structure

## 6. Technologies Used
- **React.js** (Vite)
- **JavaScript (ES6+)**
- **React Router DOM** (routing)
- **React Hooks** (`useState`, `useEffect`, `useContext`, custom hook)
- **Context API** (global cart state)
- **Fake Store API** (product data)
- **Plain CSS** (no UI libraries)
- **LocalStorage** (cart persistence)

## 7. Fake Store API Integration
Base URL: `https://fakestoreapi.com`

Endpoints used:
- `GET /products` — fetch all products (Home page)
- `GET /products/:id` — fetch single product details (Product Details page)
- `GET /products/categories` — fetch category list (Category filter)

All product data is fetched dynamically at runtime. No product data is hardcoded.

API calls are centralized in `src/services/api.js`.

## 8. Project Folder Structure
```text
proj2/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── CartItem.jsx
│   │   ├── CategoryFilter.jsx
│   │   ├── ErrorMessage.jsx
│   │   ├── Footer.jsx
│   │   ├── Loading.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProductCard.jsx
│   │   ├── ProductList.jsx
│   │   ├── SearchBar.jsx
│   │   └── SortDropdown.jsx
│   ├── context/
│   │   └── CartContext.jsx
│   ├── hooks/
│   │   └── useProducts.js
│   ├── pages/
│   │   ├── Cart.jsx
│   │   ├── Home.jsx
│   │   ├── NotFound.jsx
│   │   └── ProductDetails.jsx
│   ├── services/
│   │   └── api.js
│   ├── styles/
│   │   ├── Cart.css
│   │   ├── Footer.css
│   │   ├── Home.css
│   │   ├── index.css
│   │   ├── Navbar.css
│   │   ├── NotFound.css
│   │   ├── ProductCard.css
│   │   └── ProductDetails.css
│   ├── App.jsx
│   └── main.jsx
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 9. Application Pages and Routes
| Page | Route | Description |
|---|---|---|
| Home / Products | `/` | Product listing with search, category filter, sort |
| Product Details | `/product/:id` | Full product details and add-to-cart with quantity |
| Cart | `/cart` | Cart items, quantity controls, totals, remove/clear |
| Not Found | `*` | Friendly 404 page with link to home |

## 10. Cart Management Explanation
Cart state is managed globally using **React Context API** (`src/context/CartContext.jsx`).

### How it works
- `CartProvider` wraps the app in `main.jsx`, so all pages/components can access cart data.
- `useCart()` is a custom hook to read/update cart state easily.
- Cart actions:
  - `addToCart(product, quantity)` — adds a product or increases quantity if it already exists
  - `increaseQuantity(id)` / `decreaseQuantity(id)` — updates item quantity (minimum 1)
  - `removeFromCart(id)` — removes an item
  - `clearCart()` — empties the cart
- Derived values:
  - `cartCount` = total number of items (sum of quantities)
  - `cartTotal` = grand total price (`price * quantity` for each item)

### LocalStorage persistence
- On app load, cart is initialized from `localStorage` key: `shopsphere-cart`
- Whenever cart changes, it is saved back to `localStorage`
- This keeps the cart after refresh/reload

## 11. React Hooks Used
- `useState` — local UI/state (search term, filters, sort, menu toggle, quantity, loading/error/data states)
- `useEffect` — API fetching and syncing cart to LocalStorage
- `useContext` — accessing global cart state via `CartContext`
- `useMemo` — memoizing cart context value
- Custom hook: `useProducts()` — reusable product fetching logic

## 12. Installation and Setup Instructions
### Prerequisites
- Node.js (LTS recommended)
- npm

### Setup
1. Clone the repository (or download the project folder)
2. Open the project in VS Code / terminal
3. Install dependencies:

```bash
npm install
```

## 13. How to Run the Application
Start the development server:

```bash
npm run dev
```

Then open the local URL shown in the terminal (usually `http://localhost:5173`).

### Other useful commands
```bash
npm run build
npm run preview
npm run lint
```

## 14. Screenshots (Desktop and Mobile Placeholders)
Add screenshots after running the project.

### Desktop
- `screenshots/home-desktop.png` (placeholder)
- `screenshots/product-details-desktop.png` (placeholder)
- `screenshots/cart-desktop.png` (placeholder)

### Mobile
- `screenshots/home-mobile.png` (placeholder)
- `screenshots/cart-mobile.png` (placeholder)

## 15. GitHub Repository Link
`https://github.com/your-username/your-repo-name` (replace with your actual repository link)

## 16. Live Deployment URL
`https://your-project-name.vercel.app` (replace with your actual Vercel URL)

## 17. Deployment Instructions (Vercel)
1. Push your project to GitHub.
2. Go to [Vercel](https://vercel.com/) and sign in.
3. Click **Add New Project**.
4. Import your GitHub repository.
5. Vercel will detect Vite settings automatically:
   - Build Command: `npm run build`
   - Output Directory: `dist`
6. Click **Deploy**.
7. After deployment, copy the live URL and add it to this README.

## 18. AI Usage Declaration
AI tools (ChatGPT/Codex-style assistance) were used during development for:
- Understanding React concepts (hooks, routing, Context API)
- Debugging issues and improving code structure
- Generating/refining UI and documentation drafts

All generated code and content were reviewed, tested, and modified as needed to match the project requirements and my understanding.

---

## Manual Testing Checklist
- [ ] Products load from Fake Store API on Home page
- [ ] Search filters products by title
- [ ] Category filter works
- [ ] Price sorting works (low-high / high-low)
- [ ] Product details page loads by route `/product/:id`
- [ ] Add to cart works from Home and Product Details
- [ ] Cart count updates in Navbar
- [ ] Quantity increase/decrease works in cart
- [ ] Remove item works in cart
- [ ] Grand total is correct
- [ ] Cart persists after refresh (LocalStorage)
- [ ] 404 page shows for invalid routes
- [ ] Responsive on mobile/tablet/desktop

## Suggested Commit Messages (12+)
1. `chore: initialize react vite project`
2. `chore: add base folder structure and dependencies`
3. `feat: add api service for fakestore endpoints`
4. `feat: create navbar and home page layout`
5. `feat: display products with reusable product card components`
6. `feat: add search category filter and price sorting`
7. `feat: implement product details page and routing`
8. `feat: add cart context with localStorage persistence`
9. `feat: build cart page with quantity and remove actions`
10. `feat: add not found page and footer`
11. `style: improve responsive layout and ui styling`
12. `docs: add complete project README and deployment guide`

## GitHub Push Commands (Example)
```bash
git init
git add .
git commit -m "chore: initial project setup"
git branch -M main
git remote add origin https://github.com/your-username/your-repo-name.git
git push -u origin main
```

For later commits:
```bash
git add .
git commit -m "feat: describe your change"
git push
```
