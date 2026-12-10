# 🍔 FoodieExpress – Food Delivery Application

FoodieExpress is a full-stack food delivery web application built using the **MERN Stack (MongoDB, Express.js, React.js, and Node.js)**. It provides a seamless food ordering experience where customers can explore restaurants, browse food items, add products to their cart, place orders, and track their order status.

The application also includes a dedicated Admin Panel that allows administrators to manage food items, restaurants, customer orders, and support-related activities.

---

## 🚀 Features

### 👤 Customer Features

- **User Authentication:** Customer registration and login.
- **Browse Restaurants:** Explore available restaurants and their details.
- **Explore Food Items:** Browse food items by category.
- **Search Food:** Search for food items and restaurants.
- **Food Details:** View food descriptions, prices, categories, and restaurant information.
- **Shopping Cart:** Add, remove, and update food item quantities.
- **Checkout:** Place food orders with delivery details.
- **Cash on Delivery:** Secure order placement with COD payment.
- **Order History:** View previously placed orders.
- **Order Tracking:** Track order status and delivery progress.
- **User Profile:** Manage customer profile information.
- **Help & Support:** Access customer support and frequently asked questions.

### 🔐 Admin Panel Features

- **Admin Authentication:** Secure admin login.
- **Dashboard:** View order statistics and business information.
- **Food Management:** Add, edit, delete, search, and manage food items.
- **Restaurant Management:** Add, edit, delete, and manage restaurants.
- **Order Management:** View customer orders and manage order statuses.
- **Food Availability:** Control food item availability.
- **Restaurant Status:** Manage active and inactive restaurants.
- **Customer Support:** Manage support-related activities and FAQs.

### 🎨 UI/UX Features

- Modern and clean user interface.
- Responsive design for different screen sizes.
- Reusable React components.
- Interactive navigation.
- Modern icons and visual elements.
- User-friendly forms and modals.

---

## 🛠️ Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- Tailwind CSS
- React Router DOM
- Lucide React
- HTML5
- CSS3

### Backend

- Node.js
- Express.js
- RESTful APIs
- JWT Authentication
- bcrypt.js

### Database

- MongoDB
- Mongoose

### Development Tools

- Visual Studio Code
- Postman
- Git
- GitHub
- MongoDB Atlas
- npm

---

## 📂 Project Structure

```text
FoodieExpress/
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── admin/
│   │   ├── context/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env
│   ├── package.json
│   └── vite.config.js
│
├── Backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── app.js
│   ├── server.js
│   ├── .env
│   └── package.json
│
└── README.md
```

*Note: This is a representative project structure. Adjust folder names to match your actual repository.*

---

## ⚙️ Installation and Setup

Follow these steps to run FoodieExpress locally.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/FoodieExpress.git
```

Navigate to the project directory:

```bash
cd FoodieExpress
```

### 2. Backend Setup

Navigate to the Backend folder:

```bash
cd Backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the Backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Start the backend server:

```bash
npm run dev
```

If your project does not have a development script, use the script defined in your Backend `package.json`.

### 3. Frontend Setup

Open another terminal and navigate to the Frontend folder:

```bash
cd Frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the Frontend directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend development server:

```bash
npm run dev
```

### 4. Open the Application

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

The backend API generally runs at:

```text
http://localhost:5000
```

---

## 🔑 Environment Variables

Configure the following environment variables before running the application.

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret key for JWT authentication |
| ADMIN_EMAIL | Admin login email |
| ADMIN_PASSWORD | Admin login password |
| VITE_API_URL | Backend API base URL |

**Security Note:** Never upload `.env` files, database credentials, JWT secrets, or admin passwords to GitHub. Add them to `.gitignore`.

---

## 🔄 Application Workflow

1. Customers visit the FoodieExpress website.
2. Customers browse restaurants and available food items.
3. Customers select food items and add them to the shopping cart.
4. Customers proceed to checkout and enter delivery details.
5. Customers select Cash on Delivery.
6. The backend validates the order and stores it in MongoDB.
7. Customers can view their orders and check their order status.
8. Admin logs into the Admin Panel.
9. Admin manages restaurants, food items, and customer orders.
10. Admin updates order statuses as the order progresses.

---

## 🗄️ Database Models

The application uses MongoDB with Mongoose for data management.

Main data models include:

- **User:** Stores customer account and profile information.
- **Food:** Stores food item details, price, category, availability, and restaurant reference.
- **Restaurant:** Stores restaurant details, cuisine, location, delivery information, and status.
- **Order:** Stores customer orders, food items, delivery details, payment information, and order status.

---

## 🔒 Security

- JWT-based authentication.
- Password hashing using bcrypt.
- Protected customer and admin routes.
- Backend request validation.
- Environment-based configuration.
- Role-based access control.

---

## 🌐 Deployment

The application can be deployed using:

| Application | Suggested Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |

Configure the production API URL and environment variables before deployment.

---

## 🔮 Future Enhancements

- Live Google Maps order tracking.
- Restaurant location-based discovery.
- Online payment gateway integration.
- Advanced discount and coupon management.
- Real-time order notifications.
- Advanced Admin Dashboard with interactive analytics.
- Complete Help Desk and customer support ticket system.
- Customer reviews and ratings.
- Delivery partner management.

---

## 👨‍💻 Developer

**Developed by:** Rohit Kumar

**Project Name:** FoodieExpress – Food Delivery Application

**Technology:** MERN Stack

**Domain:** Full Stack Web Development

---

## ⭐ Support

If you find this project useful, consider giving it a ⭐ on GitHub.

Contributions, suggestions, and feedback are welcome!
