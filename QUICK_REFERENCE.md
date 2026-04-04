# 📋 QUICK REFERENCE CARD

## 🚀 3-STEP SETUP

1. **Deploy Firestore Rules**
   ```
   Firebase Console → Firestore Database → Rules
   Copy content from firestore.rules → Publish
   ```

2. **Create Indexes** (automatic)
   ```
   Run app → See index error → Click link in console → Wait 2-3 min
   ```

3. **Test**
   ```
   Create account → Add startup → Should appear immediately ✅
   ```

---

## 🔍 CONSOLE LOG REFERENCE

| Symbol | Meaning | Example |
|--------|---------|---------|
| ✅ | Success | `✅ Startup created successfully` |
| ℹ️ | Info | `ℹ️ No startups found (normal for new users)` |
| ⚠️ | Warning | `⚠️ FIRESTORE INDEX REQUIRED` |
| ❌ | Error | `❌ Error fetching startups: permission-denied` |

---

## 🐛 COMMON ERRORS & FIXES

| Error Message | Fix |
|---------------|-----|
| `permission-denied` | Deploy firestore.rules |
| `requires an index` | Click link in error, wait 2-3 min |
| `unauthenticated` | User not logged in |
| Data appears then vanishes | Check Firestore rules deployed |
| "Failed to load startups" | Check console for real error |
| Empty dashboard for new user | Normal! No startups created yet |

---

## 📊 DATA FLOW CHEAT SHEET

```
Login → Auth State Ready → userData.uid Set → 
Firestore Query → Data Loaded → UI Updated
```

**Critical:** Always wait for `userData?.uid` before querying!

---

## 🧪 TESTING COMMANDS

```javascript
// In browser console:

// Check auth state
console.log(firebase.auth().currentUser);

// Check user data
console.log('User data:', userData);

// Check Firestore config
console.log('Firebase initialized:', !!firebase.app());
```

---

## 🔒 FIRESTORE RULES QUICK CHECK

**Correct Rules (production-ready):**
```javascript
allow read: if request.auth != null;
allow create: if request.auth.uid == request.resource.data.ownerId;
```

**Wrong Rules (too permissive - testing only):**
```javascript
allow read, write: if true; // ⚠️ NEVER use in production!
```

---

## 📦 REQUIRED INDEXES

| Collection | Fields | Order |
|------------|--------|-------|
| startups | ownerId, createdAt | ASC, DESC |
| startups | isBoosted, createdAt | DESC, DESC |
| investments | investorId, createdAt | ASC, DESC |
| investments | startupId, createdAt | ASC, DESC |

**How to check:** Firebase Console → Firestore Database → Indexes → Status: "Enabled" ✅

---

## 🎯 ROLE-BASED QUERIES

**Startup Founder (sees only their own):**
```typescript
where('ownerId', '==', userData.uid)
```

**Investor (sees all):**
```typescript
orderBy('isBoosted', 'desc')
// No where clause!
```

---

## 🔄 STATE MANAGEMENT

**Loading State:**
```typescript
if (loading) return <Loading />;
```

**Error State:**
```typescript
if (error) return <Error />;
```

**Empty State:**
```typescript
if (data.length === 0) return <EmptyState />;
```

**Success State:**
```typescript
return <DataList data={data} />;
```

---

## ⚡ QUICK VERIFICATION

After setup, verify these work:

- [ ] New startup appears immediately after creation
- [ ] Different users see different startups
- [ ] Investors see all startups
- [ ] Console shows ✅ success messages
- [ ] No ❌ errors in console
- [ ] Page refresh doesn't clear data

---

## 🆘 EMERGENCY DEBUGGING

**Still not working? Try these in order:**

1. **Clear browser cache** → Hard refresh (Ctrl+Shift+R)
2. **Check Firebase Console** → Is data actually in Firestore?
3. **Verify rules deployed** → Check timestamp in Firebase Console
4. **Wait for indexes** → Can take 2-3 minutes to build
5. **Check console errors** → Look for specific error messages
6. **Try different browser** → Rule out browser-specific issues

---

## 📞 SUPPORT CHECKLIST

Before asking for help, provide:

- [ ] Screenshot of browser console (with errors)
- [ ] Screenshot of Firestore rules in Firebase Console
- [ ] Screenshot of indexes status in Firebase Console
- [ ] Screenshot of sample document in Firestore
- [ ] Steps you've already tried

---

## 🎓 REMEMBER

**The code is already correct!** 

If startups don't appear, it's 99% likely:
1. Firestore rules not deployed ← Most common
2. Composite indexes not created
3. User not properly logged in

**Check these three things first!**

---

## 🏆 SUCCESS CRITERIA

Your platform works correctly when:

✅ Founder sees only their startups
✅ Investor sees all startups  
✅ New data appears without refresh
✅ Console shows green ✅ messages
✅ No "Failed to load" errors
✅ Different accounts see different data

---

**For detailed help, see README.md and TROUBLESHOOTING.md**
