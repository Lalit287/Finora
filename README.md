# Finora - Premium Financial Dashboard
 
A modern, sophisticated expense tracking dashboard built with React, Next.js, Tailwind CSS, and shadcn/ui. Inspired by Stripe, Linear, and Notion for a premium user experience.
 
## Features
 
### Dashboard
- **Summary Cards**: Quick overview of Total Income, Total Expenses, Current Balance, and Monthly Savings
- **Recent Transactions**: View your latest transactions with search and filter capabilities (All/Income/Expense)
- **Budget Status**: Visual representation of monthly budget progress with percentage tracking
- **Quick Stats**: Category breakdown showing top expenses and spending patterns
- **Pro Tips**: Personalized financial insights and recommendations
### Pages
- **Dashboard** (`/`): Main financial overview with summary cards and recent transactions
- **Transactions** (`/transactions`): Full transaction management (ready for expansion)
- **Analytics** (`/analytics`): Charts and visualizations for financial insights
- **Budgets** (`/budgets`): Budget tracking with visual progress indicators
- **Profile** (`/profile`): User profile management and settings
- **Settings** (`/settings`): App preferences, notifications, and privacy settings
### User Interface
- **Responsive Sidebar**: Collapsible navigation with active state indicators
- **Professional Navbar**: Search, notifications, theme toggle, and user profile
- **Dark/Light Mode**: Toggle between dark and light themes
- **Premium Components**:
  - Gradient badges and icons
  - Smooth transitions and hover effects
  - Progress bars with color coding
  - Transaction filtering and search
  - Budget warning indicators
### Design System
- **Color Palette**: Purple/Blue primary with Orange accents
- **Typography**: Clean, modern typography with consistent sizing
- **Spacing**: Generous padding and margins for premium feel
- **Shadows**: Subtle shadows for depth and layering
- **Rounded Corners**: Consistent border radius throughout
## Tech Stack
 
- **Frontend**: React 19 with Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4 with custom theme
- **Icons**: Lucide React (100+ beautiful icons)
- **UI Components**: shadcn/ui
- **Language**: TypeScript
- **Build Tool**: Turbopack (default in Next.js 16)
## Getting Started
 
### Prerequisites
- Node.js 18+ or Bun
- pnpm, npm, or yarn
### Installation
 
```bash
# Install dependencies
pnpm install
 
# Start development server
pnpm dev
 
# Build for production
pnpm build
 
# Start production server
pnpm start
```
 
The app will be available at `http://localhost:3000`
 
## Performance
 
- **Code Splitting**: Automatic with Next.js
- **Image Optimization**: Next.js Image component ready
- **CSS**: Optimized with Tailwind CSS v4
- **Bundle Size**: Minimal dependencies
## Responsive Design
 
- **Mobile**: Full mobile optimization (375px+)
- **Tablet**: Responsive grid layouts (768px+)
- **Desktop**: Multi-column layouts (1024px+)
## Future Enhancements
 
- Chart.js integration for analytics
- Real database integration (e.g., Supabase or Firebase)
- User authentication
- Transaction export (CSV/PDF)
- Budget alerts and notifications
- Receipt upload and OCR
- Multi-currency support
- Transaction categories customization
 
