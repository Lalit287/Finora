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

## Project Structure

```
├── app/
│   ├── layout.tsx           # Root layout with theme support
│   ├── page.tsx            # Dashboard page
│   ├── globals.css         # Global styles & design tokens
│   ├── transactions/       # Transactions page
│   ├── analytics/          # Analytics page
│   ├── budgets/            # Budgets page
│   ├── profile/            # Profile page
│   └── settings/           # Settings page
└── components/
    ├── sidebar.tsx                 # Collapsible navigation
    ├── navbar.tsx                  # Top navigation bar
    ├── dashboard-content.tsx        # Main dashboard layout
    ├── summary-cards.tsx           # 4-card summary display
    ├── stat-card.tsx               # Individual stat card
    ├── recent-transactions.tsx      # Transaction table with search/filter
    ├── quick-stats.tsx             # Budget status & expense breakdown
    ├── add-transaction-modal.tsx    # Transaction creation form
    ├── analytics-charts.tsx         # Chart placeholders
    ├── budget-cards.tsx            # Budget tracking cards
    ├── profile-content.tsx          # User profile management
    └── settings-content.tsx         # App settings & preferences
```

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

## Color System

The design uses a semantic color system defined in `globals.css`:

- **Primary**: `oklch(0.5 0.16 264.376)` - Purple/Blue
- **Accent**: `oklch(0.6 0.18 35)` - Orange
- **Destructive**: Red for alerts and delete actions
- **Chart Colors**: 5-color palette for data visualization
- **Dark Mode**: Full dark mode support with adjusted contrast

## Components

### Summary Cards
Displays 4 key metrics with trend indicators and colorful gradient icons.

```tsx
<SummaryCards />
```

### Recent Transactions
Filterable transaction list with search, category display, and quick actions.

```tsx
<RecentTransactions onAddTransaction={handleClick} />
```

### Budget Cards
Visual budget tracking with progress bars and warning indicators.

```tsx
<BudgetCards />
```

### Add Transaction Modal
Form for creating new income or expense transactions with category selection.

```tsx
<AddTransactionModal isOpen={open} onClose={handleClose} />
```

## Customization

### Theme
Modify color tokens in `app/globals.css` under the `:root` and `.dark` selectors.

### Icons
All icons come from Lucide React. Browse available icons at [lucide.dev](https://lucide.dev)

### Spacing
Tailwind spacing scale is used throughout. Modify in `globals.css` `--radius` variable.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- **Code Splitting**: Automatic with Next.js
- **Image Optimization**: Next.js Image component ready
- **CSS**: Optimized with Tailwind CSS v4
- **Bundle Size**: Minimal dependencies

## Responsive Design

- **Mobile**: Full mobile optimization (375px+)
- **Tablet**: Responsive grid layouts (768px+)
- **Desktop**: Multi-column layouts (1024px+)

## Accessibility

- Semantic HTML elements
- ARIA labels for interactive elements
- Color contrast compliant
- Keyboard navigation support
- Screen reader friendly

## Future Enhancements

- Chart.js integration for analytics
- Real database integration
- User authentication
- Transaction export (CSV/PDF)
- Budget alerts and notifications
- Receipt upload and OCR
- Multi-currency support
- Transaction categories customization
- Mobile app (React Native)

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Contributing

Contributions are welcome! Feel free to submit issues and pull requests.

## Support

For issues, questions, or feature requests, please open an issue on GitHub.

---

Built with ❤️ using React, Next.js, and Tailwind CSS
