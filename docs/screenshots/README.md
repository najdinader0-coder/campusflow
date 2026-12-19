# CampusFlow screenshot capture guide

These images are genuine captures from the running CampusFlow Expo Web app at a 393 × 852 viewport. They use only the local demonstration account and synthetic sample data; no mockups or images from another project were used.

1. Run `npm run web`.
2. Sign in with `student@campusflow.edu` / `Campus123!`.
3. Capture each screen at a mobile-sized browser viewport or from Expo Go.
4. Save PNG files in this directory with the names below.

| File                  | How to reach it                               |
| --------------------- | --------------------------------------------- |
| `welcome.png`         | Initial application screen                    |
| `login.png`           | Select “Log in” from Welcome                  |
| `home.png`            | Home tab after sign-in                        |
| `store-menu.png`      | Open Cedar Coffee or North Bite from Home     |
| `product-details.png` | Open an in-stock product                      |
| `printing.png`        | Open Print Lab and choose a printing service  |
| `cart.png`            | Add a product and open the cart shortcut      |
| `checkout.png`        | Continue from Cart to Checkout                |
| `order-tracking.png`  | Confirm a simulated order, then open Tracking |
| `orders-history.png`  | Open the Orders tab                           |
| `wallet.png`          | Open the Wallet tab                           |
| `profile.png`         | Open the Profile tab                          |

Avoid screenshots containing personal information. Replace this guide with linked images in the root README once the captures are available.

## Automated capture

The checked-in gallery was captured with the local Playwright scripts using the local Chrome installation. Start Expo Web first with `npm run web`, then run `npm run screenshots` from the repository root. The scripts overwrite the PNGs in this directory.
