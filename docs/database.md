# What the app keeps in Firestore

[firestore.rules](firestore.rules) is a copy of the rules in the Firebase console. Changing it here changes nothing in Firebase: paste it into **Firestore Database** > **Rules** and publish it there too.

Check this list when you change the rules. The tests in `src/shared/saves.test.js` fail if the names the forms save ever change.

## `users/{uid}`

One record for each person, which only they should be able to read or change. Saved through `src/shared/userDb.js`, or `src/features/rewards/rewardsDb.js` for points and offers.

| Field | What it is | Saved by |
| --- | --- | --- |
| `rewardPoints` | number | rewards, food orders, table bookings |
| `membershipCode` | text | rewards, home |
| `redeemedOfferIds` | list of text | rewards |
| `redeemedOffers` | list of `id`, `title`, `points`, `expiryInfo`, `redeemedAt`, `cardExpiresAt` | rewards |
| `photoString` | text, a small picture | profile |
| `dashboardLayout` | list | home |
| `dashboardLayoutMode` | text | home |
| `liveTilesLayoutsV5` | map | home |
| `theme` | map | themes |
| `accessibility` | map | ease of access |
| `weatherPlace` | map of `lat`, `lon`, `name` | weather |

## Bookings and orders

Guests add these, and can read, change or cancel the ones with their own `email`. The admin page reads them all, sets `status` and deletes them.

Every new one also has `createdAt` (the server's time) and `status`, which starts as `pending`. The admin page changes it to `approved`, `denied` or `completed`.

| Collection | Saved when it's new | Saved when a guest edits it |
| --- | --- | --- |
| `restaurant_bookings` | `email`, `userId`, `branch`, `customerName`, `partySize`, `date`, `time`, `notes` | `date`, `dateBooked`, `time`, `timeBooked`, `partySize`, `peopleCount` |
| `restaurant_orders` | `email`, `restaurant`, `customerName`, `tableNumber`, `menu`, `foodItems`, `drinkItems`, `items`, `subtotal`, `discountApplied`, `totalPrice`, `allergens`, `additionalNotes` | `menu`, `foodItems`, `drinkItems`, `tableNumber` |
| `breakfast_checkin` | `email`, `roomNumber`, `firstName`, `lastName`, `customerName`, `date`, `time`, `breakfastType`, `additionalNotes` | `date`, `time`, `roomNumber`, `breakfastType`, `additionalNotes` |
| `hotel_bookings` | `email`, `location`, `customerName`, `firstName`, `lastName`, `phone`, `startDate`, `endDate`, `nights`, `adults`, `children`, `roomType`, `accessibleRoom`, `additionalNotes` | `location`, `startDate`, `endDate`, `nights`, `adults`, `children`, `roomType`, `accessibleRoom`, `additionalNotes` |
| `hotel_checkin` | `email`, `location`, `lastName`, `date`, `time`, `additionalNotes` | `location`, `date`, `time`, `additionalNotes` |
| `hotel_checkout` | `email`, `location`, `roomNumber`, `lastName`, `date`, `time`, `additionalNotes` | `location`, `roomNumber`, `time`, `additionalNotes` |

The email on a room booking is typed in, so it can differ from the one the guest signed in with.

## `orgs/{orgId}`

Used by HiRota, which is unfinished and can't be opened yet: `members`, `invites`, `shifts`, `punches` and `auditLog`. See `src/features/rota/rotaDb.js`.
