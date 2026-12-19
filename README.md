# CampusFlow

> An original mobile campus-commerce portfolio app built with React Native, Expo, and TypeScript.

CampusFlow lets students discover campus stores, configure print jobs, place simulated delivery orders, track them against delivery windows, and manage a local demo wallet. It is designed as a software-engineering portfolio project: the UI, sample data, architecture, and business rules are independently implemented for this repository.

## Screenshots

|                                                                       |                                                                   |
| --------------------------------------------------------------------- | ----------------------------------------------------------------- |
| ![CampusFlow welcome screen](docs/screenshots/welcome.png)            | ![CampusFlow login screen](docs/screenshots/login.png)            |
| **Welcome** — original campus-commerce introduction.                  | **Login** — local demonstration account access.                   |
| ![CampusFlow home screen](docs/screenshots/home.png)                  | ![CampusFlow store menu](docs/screenshots/store-menu.png)         |
| **Home** — store discovery, availability, wallet, and search.         | **Store Menu** — catalog browsing and stock visibility.           |
| ![CampusFlow product details](docs/screenshots/product-details.png)   | ![CampusFlow print configuration](docs/screenshots/printing.png)  |
| **Product Details** — options, live price, quantity, and cart action. | **Print Lab** — configured color printing with live pricing.      |
| ![CampusFlow cart](docs/screenshots/cart.png)                         | ![CampusFlow checkout](docs/screenshots/checkout.png)             |
| **Cart** — one-store order summary and delivery total.                | **Checkout** — locations, delivery scheduling, and payment.       |
| ![CampusFlow order tracking](docs/screenshots/order-tracking.png)     | ![CampusFlow orders history](docs/screenshots/orders-history.png) |
| **Order Tracking** — scheduled delivery timeline and demo controls.   | **Orders History** — persisted order list and status filters.     |
| ![CampusFlow wallet](docs/screenshots/wallet.png)                     | ![CampusFlow profile](docs/screenshots/profile.png)               |
| **Wallet** — simulated balance and transactions.                      | **Profile** — account details and saved delivery locations.       |

## Highlights

- Student registration, validation, persistent local sessions, and logout
- Store discovery with search, category filters, store-hours status, product options, and photo-backed catalog cards
- Shared, persisted inventory with stock deduction after completed checkout and exactly-once restocking for eligible cancellations
- One-store cart, quantities, cents-based totals, minimum order, delivery fee, and free-delivery threshold rules
- Print Lab service presets, page/copy/color/duplex/binding configuration, centralized pricing, and cart integration
- Checkout with saved locations, Lebanon campus-time delivery dates/slots, simulated cash or wallet payment, and duplicate-order protection
- Scheduled delivery tracking with real/demo clock modes, cancellation, refunds, ratings, reorder checks, and history filters
- Per-account orders, wallet, carts, and locations; device-wide inventory shared across demonstration accounts

## Technology

- React Native with Expo and Expo Web
- TypeScript
- React Navigation
- React Context API and AsyncStorage
- Jest, ESLint, and Prettier
- Expo Vector Icons and Unsplash-hosted illustrative photography

## Architecture

```text
src/
  components/    Reusable UI, image, cart, and form elements
  data/          Original synthetic stores and product catalog
  navigation/    Auth stack, tab navigation, and app stack
  screens/       Authentication, browsing, cart, checkout, wallet, profile, tracking
  services/      Inventory, cart, printing, delivery, storage, money, scheduling rules
  state/         App-wide Context state and persistence coordination
  types/         Domain and navigation TypeScript models
  __tests__/     Business-rule and persistence coverage
```

## Run locally

Prerequisites: Node.js LTS and a current Expo-compatible environment.

```bash
npm install
npm run web
```

Open the local Expo Web URL shown in the terminal (normally `http://localhost:8081`). For Expo Go, run `npm start` and scan the QR code with a compatible Expo Go client.

### Demo account

```text
Email:    student@campusflow.edu
Password: Campus123!
```

The demo credentials are intentionally public sample data. Authentication is local-only and is not production security.

## Quality checks

```bash
npm run format:check
npm run typecheck
npm run lint
npm test -- --watch=false
npx expo-doctor
npx expo export --platform web
```

## Simulation and known limitations

- Authentication, wallet funds, payments, printing, delivery, inventory, courier details, and order status are simulated locally.
- There is no backend, payment processor, document upload, secure credential hashing, push notification service, or live courier integration.
- Product and storefront photographs are remote illustrative Unsplash images; see [ATTRIBUTIONS.md](ATTRIBUTIONS.md).
- The app has been type-checked, linted, unit-tested, and bundled for Expo Web. Physical Android/iOS testing and automated browser screenshot capture were not performed here.

## Repository hygiene

Generated directories, local configuration, credentials, build output, and editor files are excluded by `.gitignore`. Before publishing, review `git status`, ensure the screenshots are genuine, and keep the repository free of secrets or private project material.

## License

MIT. See [LICENSE](LICENSE).
