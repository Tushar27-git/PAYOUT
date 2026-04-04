# 🔧 FIREBASE SETUP & TROUBLESHOOTING GUIDE

## 📋 PROBLEM DIAGNOSIS

If startups are being added to Firestore but not showing on the website, the issue is likely:

1. **Firestore Security Rules** (most common)
2. **Firebase Configuration**
3. **Authentication State**
4. **Composite Index Requirements**

---

## ✅ SOLUTION 1: UPDATE FIRESTORE RULES

### Step 1: Deploy Firestore Rules

1. Open [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Go to **Firestore Database** → **Rules**
4. Replace the existing rules with the content from `firestore.rules` file
5. Click **Publish**

### Step 2: Verify Rules Are Active

After publishing, you should see something like:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      ...
```

---

## ✅ SOLUTION 2: CREATE COMPOSITE INDEXES

### Why You Need Indexes

Firestore requires composite indexes when you query with:
- Multiple `where` clauses
- `where` + `orderBy` on different fields
- Multiple `orderBy` clauses

### Required Indexes for This App

#### Index 1: Startups - Owner + CreatedAt
```
Collection: startups
Fields indexed:
  - ownerId (Ascending)
  - createdAt (Descending)
```

#### Index 2: Startups - Boosted + CreatedAt
```
Collection: startups
Fields indexed:
  - isBoosted (Descending)
  - createdAt (Descending)
```

#### Index 3: Investments - InvestorId + CreatedAt
```
Collection: startups
Fields indexed:
  - investorId (Ascending)
  - createdAt (Descending)
```

#### Index 4: Investments - StartupId + CreatedAt
```
Collection: investments
Fields indexed:
  - startupId (Ascending)
  - createdAt (Descending)
```

### How to Create Indexes

**Option A: Automatic (Recommended)**
1. Try to load the page with the query
2. Check browser console for error message like:
   ```
   The query requires an index. You can create it here: https://console.firebase.google.com/...
   ```
3. Click the link in the error message
4. Wait 2-3 minutes for index to build

**Option B: Manual**
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Navigate to **Firestore Database** → **Indexes**
3. Click **Create Index**
4. Fill in the collection name and fields from above
5. Click **Create**

---

## ✅ SOLUTION 3: CHECK FIREBASE CONFIGURATION

### Verify `.env.local` File

Make sure your `.env.local` file exists and has all required values:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

### Test Firebase Connection

Add this to any page temporarily to verify Firebase works:

```typescript
useEffect(() => {
  console.log('Firebase Config:', {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? 'Set' : 'Missing',
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ? 'Set' : 'Missing',
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ? 'Set' : 'Missing',
  });
  console.log('Auth state:', user ? 'Logged in' : 'Not logged in');
  console.log('User data:', userData);
}, [user, userData]);
```

---

## ✅ SOLUTION 4: DEBUG AUTHENTICATION

### Check Auth State in Browser Console

Open browser console and check:

```javascript
// Should show Firebase auth object
console.log(firebase.auth().currentUser);
```

### Common Auth Issues

**Issue**: `userData` is null even when logged in
**Solution**: 
1. Check if user document exists in Firestore under `users/{uid}`
2. Verify the user was created during signup
3. Try logging out and back in

**Issue**: Auth state changes too slowly
**Solution**: 
- The app correctly waits for `userData?.uid` before fetching
- Make sure AuthContext's `loading` state is being respected

---

## 🧪 TESTING THE FIX

### Test 1: Startup Dashboard (Founder View)

1. Log in as a startup founder
2. Go to `/dashboard/startup`
3. Check browser console for:
   ```
   ✓ Should see: Fetching startups for ownerId: abc123
   ✓ Should NOT see: "Failed to load startups"
   ```
4. Startups should appear on the dashboard

### Test 2: Investor Explore Page

1. Log in as an investor
2. Go to `/dashboard/investor/explore`
3. Check browser console for:
   ```
   ✓ Should see: Successfully loaded X startups
   ✓ Should NOT see any Firebase query errors
   ```
4. All startups from Firestore should be visible

### Test 3: Add New Startup

1. Log in as startup founder
2. Add a new startup at `/dashboard/startup/add`
3. After submission:
   ```
   ✓ Should redirect to dashboard
   ✓ New startup should immediately appear
   ✓ No page refresh needed
   ```

### Test 4: Cross-User Isolation

1. Create two startup accounts (User A and User B)
2. User A creates a startup
3. Log in as User B
4. Check User B's dashboard:
   ```
   ✓ User B should NOT see User A's startup
   ✓ Only User B's own startups should appear
   ```

---

## 🔍 DEBUGGING CHECKLIST

When startups don't appear, check these in order:

- [ ] Is user logged in? (Check `userData` in React DevTools)
- [ ] Does `userData.uid` have a value?
- [ ] Are Firestore rules published and correct?
- [ ] Do required composite indexes exist?
- [ ] Is Firebase config in `.env.local` correct?
- [ ] Are there errors in browser console?
- [ ] Does data exist in Firestore? (Check Firebase Console → Firestore Database)
- [ ] Is `ownerId` field set correctly on startup documents?

---

## 📊 VERIFY DATA IN FIREBASE CONSOLE

### Check Startups Collection

1. Go to Firebase Console → Firestore Database
2. Navigate to `startups` collection
3. Click on any startup document
4. Verify it has these fields:
   ```
   ✓ id: (auto-generated)
   ✓ ownerId: "abc123..." (matches user's uid)
   ✓ name: "Startup Name"
   ✓ description: "..."
   ✓ industry: "AI & Machine Learning"
   ✓ stage: "Seed"
   ✓ fundingGoal: 500000
   ✓ fundingRaised: 0
   ✓ views: 0
   ✓ isBoosted: false
   ✓ createdAt: timestamp
   ```

### Check Users Collection

1. Navigate to `users` collection
2. Verify each user has:
   ```
   ✓ uid: (matches auth uid)
   ✓ email: "user@example.com"
   ✓ name: "User Name"
   ✓ role: "startup" or "investor"
   ✓ createdAt: timestamp
   ```

---

## 🚀 QUICK FIX: TEMPORARILY OPEN RULES

**⚠️ WARNING: ONLY FOR TESTING - NOT FOR PRODUCTION**

If you want to quickly test if rules are the issue:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

This allows ANY authenticated user to read/write EVERYTHING.

**To restore security:**
1. Test if data now loads
2. If yes, the issue was rules
3. Immediately restore the proper rules from `firestore.rules`

---

## 🆘 STILL NOT WORKING?

If you've tried everything above and it still doesn't work:

### Enable Debug Logging

Add this to the top of `src/lib/firebase.ts`:

```typescript
import { connectFirestoreEmulator } from 'firebase/firestore';
import { connectAuthEmulator } from 'firebase/auth';

// Enable verbose logging
if (typeof window !== 'undefined') {
  (window as any).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}
```

### Check Specific Error Messages

Common Firebase errors and solutions:

| Error | Solution |
|-------|----------|
| `permission-denied` | Update Firestore rules |
| `not-found` | Create composite index |
| `unauthenticated` | User not logged in properly |
| `invalid-argument` | Check field types in Firestore |
| `failed-precondition` | Index is building (wait 2-3 mins) |

### Contact Support

If nothing works, provide:
1. Screenshot of Firestore rules
2. Screenshot of browser console errors
3. Screenshot of a startup document in Firestore
4. Your Firebase project ID

---

## ✅ FINAL VERIFICATION

After applying fixes, verify these work:

- [ ] Startup founder sees ONLY their own startups
- [ ] Different founders see different startups
- [ ] Investors see ALL startups in explore page
- [ ] Adding a startup makes it appear immediately
- [ ] No "Failed to load" errors
- [ ] No dummy/hardcoded data anywhere
- [ ] Page refresh keeps the data loaded

---

## 📝 DEPLOYMENT NOTES

### Before Deploying to Production

1. ✅ Firestore rules are properly configured
2. ✅ All required indexes are created
3. ✅ Environment variables are set in hosting platform
4. ✅ Test with multiple user accounts
5. ✅ Verify no console errors
6. ✅ Remove any debug logging

### Production Checklist

- [ ] `.env.local` → Set in Vercel/Netlify environment variables
- [ ] Firestore rules → Production-ready (no overly permissive rules)
- [ ] Indexes → All built and active
- [ ] Auth → Email verification enabled (optional)
- [ ] Billing → Firebase project has billing enabled (for production usage)

---

**💡 Most Common Fix**: 90% of "data not showing" issues are fixed by:
1. Publishing the correct Firestore rules
2. Creating the required composite indexes

**Deploy the `firestore.rules` file first, then create indexes!**
