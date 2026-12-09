# Sedap Cooker

Sedap restoran tarmog'ining oshxona paneli. Buyurtmalarni navbat bo'yicha yuritish, tayyor taomlarni belgilash va ta'm sifatini 10 ballik tizimda baholash uchun.

## Texnologiyalar

- React 19 + Vite
- Tailwind CSS 4 + daisyUI 5 (custom `cooker` theme)
- React Router DOM 7 (protected/public route'lar)
- Redux Toolkit + Redux Persist (auth + demo buyurtmalar)
- React Icons, React Toastify
- Axios + json-server (`Server/db.json`)

## Struktura

```txt
Cooker/
├── src/
│   ├── api/client.js                  # axios instance (VITE_API_URL)
│   ├── app/store.js                   # Redux store + persist
│   ├── components/
│   │   ├── common/                    # Logo, PageHeader, EmptyState, RootLoader
│   │   ├── layout/                    # CookerLayout, Navbar, Sidebar
│   │   └── orders/                    # OrderCard, ReadyOrderCard, RatingInput
│   ├── config/navigation.js           # sidebar menyusi
│   ├── data/orders.js                 # demo buyurtmalar
│   ├── features/
│   │   ├── auth/authSlice.js          # loginCook, logout, selectors
│   │   └── orders/ordersSlice.js      # statuslar, ta'm bahosi, reset
│   ├── hooks/useLogout.js
│   ├── pages/
│   │   ├── auth/LoginPage.jsx
│   │   ├── orders/OrdersPage.jsx      # yangi / tayyorlanmoqda
│   │   ├── ready/ReadyOrdersPage.jsx  # tayyor + 10 ballik baho
│   │   ├── profile/ProfilePage.jsx
│   │   └── NotFoundPage.jsx
│   ├── routes/                        # AppRoutes, ProtectedRoute, PublicRoute
│   ├── utils/formatters.js
│   ├── App.jsx
│   ├── index.css                      # tailwind + daisyUI theme
│   └── main.jsx
├── .env                               # VITE_API_URL
└── vite.config.js                     # tailwind plugin + `@` alias
```

## Ishga tushirish

```bash
# 1. json-server (Server papkasida)
cd Server
npm install
npm start

# 2. Cooker paneli (boshqa terminalda)
cd Cooker
npm install
npm run dev
```

Panel: `http://localhost:5174`  
API: `http://localhost:3001`

> `5174` band bo'lsa, Vite keyingi bo'sh portni tanlaydi.

## Demo kirish

| Email          | Parol   |
| -------------- | ------- |
| cook1@sedap.uz | cook123 |

Login faqat `role: "cook"` va `status: "active"` bo'lgan xodimga ruxsat beradi. Ro'yxatdan o'tish sahifasi yo'q — xodimlar Owner panelidan qo'shiladi.

## Buyurtma oqimi

1. **Buyurtmalar** — yangi buyurtmalar ro'yxati.
2. **Tayyorlashni boshlash** — buyurtma `cooking` holatiga o'tadi.
3. **Tayyor deb belgilash** — buyurtma `ready` holatiga o'tadi.
4. **Tayyor buyurtmalar** — tayyor taomni 1 dan 10 gacha baholash.
5. Baholar asosida o'rtacha ta'm ko'rsatkichi hisoblanadi.

## Demo ma'lumotlar

Hozircha buyurtmalar `src/data/orders.js`dan olinadi va Redux Persist orqali `localStorage`da saqlanadi. Profil sahifasidagi **"Demo buyurtmalarni tiklash"** tugmasi boshlang'ich holatni qaytaradi.

> Keyingi bosqichda buyurtmalar json-server `orders` API'siga ulanadi. Hozircha serverga POST qilinmaydi.

## Keyingi qadamlar

- `orders` API'sini ulash (cashier bilan umumiy oqim)
- Real vaqtda yangilanish (WebSocket / polling)
- Ta'm bahosi bo'yicha Owner hisobotlari
- Tayyorlash vaqti va oshpaz samaradorligi statistikasi
