# Product Explorer

A React Native CLI shopping app built in JavaScript for a mobile development assessment. It uses the live [DummyJSON products API](https://dummyjson.com/docs/products), React Navigation native stack, Context API with `useReducer`, and AsyncStorage. No Expo or backend is used.

## Features

- Two-column product list with API pagination (10 records per request), pull to refresh, loading, empty and retry states.
- Debounced search, dynamic categories, price sorting, and combined filtering across the full result set.
- Product details with gallery, rating, reviews, price, stock status, and stock-aware Add to Cart.
- Cart badge, quantity controls, removal, USD totals, and persistent cart.
- JavaScript solutions for merging duplicate products and debouncing.

The API is accessed through `src/services/productApi.js`. Standard listing, search, category and default price sorting use server pagination. Combined conditions fetch the complete relevant set with `limit=0`, then filter or sort it before local paging. Search waits about 400 ms. Older requests are aborted and ignored.

Context and `useReducer` keep cart rules in one place and make screen updates predictable. AsyncStorage uses `@product_explorer_cart`. The cart is restored before navigation renders; writes are queued in order so fast updates persist correctly. Prices returned by the API are used directly as payable USD prices.

## Structure

```text
android/ ios/              Native React Native CLI projects
src/services/              DummyJSON API
src/screens/               Product list, details, cart
src/navigation/            Native stack
src/context/               Cart provider and reducer
src/hooks/                 Cart, products, debounce
src/storage/               AsyncStorage helpers
src/components/            Reusable UI elements
src/constants/             Design tokens and formatting
logical-coding/            Standalone JavaScript solutions
__tests__/                 Business logic tests
App.js index.js            Application entry
```

## Requirements and commands

Use Node.js 22.11+, JDK 17, Android Studio with an Android SDK and emulator or device. Set `ANDROID_HOME` and configure the Android SDK paths in your environment. On macOS, install Xcode and CocoaPods for iOS.

```bash
npm install
npm start
npm run android
npm run ios                 # macOS only; run pod install in ios/ first
npm test -- --runInBand --watch=false
npm run lint
node logical-coding/question1-mergeProducts.js
node logical-coding/question2-debounce.js
```

Run commands from this `ProductExplorer` directory. For iOS, run `cd ios && pod install` before `npm run ios`. `npm run android` installs to a connected emulator or device. For a build without installation, run `cd android && ./gradlew app:assembleDebug` (Windows: `gradlew.bat app:assembleDebug`).

## Logical coding

The merge solution uses a Map and returns `124000` for the sample. It assumes duplicate IDs have the same price and uses O(n) time and O(n) space. The debounce solution preserves arguments and calling context, executes the final call after the delay, and exposes `cancel()`.

## Verification and limits

Run the automated tests and lint commands above. Manual device verification should cover pagination, refresh, search, categories, sorting, details, stock, cart quantity, app restart, network retry, and screen sizes. The app requires network access to DummyJSON. No optional favorites, dark mode, or skeleton loading were added. Screenshots have not been captured.
