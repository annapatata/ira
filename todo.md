# TODO – Φάση 0 ✅ ολοκληρώθηκε (3/12/2026)

Ο κώδικας της Φάσης 0 είναι έτοιμος. Μένει να στηθεί το Supabase.

## 1. Supabase project

1. https://supabase.com → **Start your project** → εγγραφή (GitHub ή email).
2. **New project**:
   - **Name:** `heraklis-volley-dev`
   - **Database Password:** πάτα **Generate** και **φύλαξέ τον** (θα χρειαστεί στο βήμα 6). Μην τον στείλεις σε κανέναν.
   - **Region:** **Central EU (Frankfurt)**
   - **Plan:** Free
3. Περίμενε 1–2 λεπτά να ετοιμαστεί.
4. **Project Settings → API Keys**: κράτα
   - το **Project URL** (π.χ. `https://abcd1234.supabase.co`)
   - το **anon public** (ή **Publishable**) key — **όχι** το `service_role` / `secret`.
5. **Authentication → Sign In / Providers** → **κλείσε** το «Allow new users to sign up».
6. Στο terminal του VS Code, μέσα στο `d:\ira` (`abcd1234` = το κομμάτι του URL πριν το `.supabase.co`):
   ```
   npm install
   npx supabase login
   npx supabase link --project-ref abcd1234
   npx supabase db push --remote --include-seed
   ```
   - Το `login` ανοίγει τον browser για επιβεβαίωση.
   - Το `link` ζητά τον κωδικό βάσης (βήμα 2).
   - Στο `db push` απάντησε `Y`.
7. Δώσε στο Claude το **Project URL** και το **anon/publishable key** (είναι δημόσια). Θα φτιάξει το `.env.local` (δεν ανεβαίνει στο git).

> Οι δοκιμαστικοί λογαριασμοί έχουν όλοι κωδικό `Test-1234`, γι' αυτό το project είναι `-dev`.
> Στη Φάση 7 θα φτιαχτεί καθαρό project για κανονική χρήση.

## 2. Έλεγχος «Έτοιμο όταν»

1. `npm run dev` → http://localhost:5173: σκούρα σελίδα «Σύνδεση» με «Όνομα χρήστη» και «Κωδικός». Δοκίμασε και σε στενό παράθυρο (~360 px).
2. Supabase → **Table Editor**: 8 πίνακες, ο καθένας με RLS ενεργό.
3. `npm run test:rls`: πρέπει να περάσουν και τα 28 tests.
4. Μετά → commit ολοκλήρωσης Φάσης 0 και πάμε στη Φάση 1.
