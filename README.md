# ShopDeal

[Demo Video 🎥](https://drive.google.com/file/d/1L90i_O6w-HaBOuS-jU5qZ4AQXREMThdk/view?usp=sharing)

## Description  
**ShopDeal** is a full-stack web application that helps users track online products and get instant alerts when the price drops. It solves the problem of missing the right time to buy — especially when product prices fluctuate frequently.  

The app includes user authentication, product tracking via URLs, automated price monitoring, and real-time alerts — all wrapped in a clean and responsive UI built with modern web technologies.

## Table of Contents  
- [Features](#features)  
- [Tech Stack](#tech-stack)  
- [Project Structure](#project-structure)  
- [Installation & Setup](#installation--setup)  
- [Usage](#usage)  
- [Demo](#demo)  
- [Challenges & Learnings](#challenges--learnings)  
- [Future Improvements](#future-improvements)  
- [Credits](#credits)  
- [License](#license)  

## Features  
- ✅ User signup and login with secure authentication (JWT + password hashing)  
- ➕ Ability to add a product URL for tracking  
- 🔄 Backend periodically checks for price changes (via API or scraping logic)  
- 🔔 Real-time alerts on price drops or changes displayed in user dashboard  
- 🖥️ Clean, responsive UI for smooth user experience  

## Tech Stack  
- **Frontend:** React + Vite  
- **Backend:** Node.js, Express.js  
- **Database:** MongoDB (with Mongoose)  
- **Tools / Libraries:** Axios, JSON Web Tokens (JWT), bcrypt (or similar) for password hashing, concurrently (for running frontend & backend), environment variables via dotenv  

## Project Structure  
A recommended structure for the project:  
```
ShopDeal/
├── backend/
│   ├── node_modules/
│   ├── src/
│   ├── .env
│   ├── package-lock.json
│   ├── package.json
│
├── frontend/
│   ├── node_modules/
│   ├── public/
│   ├── src/
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│
├── node_modules/
├── .gitignore
├── package-lock.json
├── package.json
├── README.md

## Installation & Setup  
1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd shopdeal
   ```  
2. Backend setup:  
   ```bash
   cd server  
   npm install  
   # create a .env file (or copy from .env.example) and set environment variables:  
   # e.g. MONGO_URI, JWT_SECRET, PORT, etc.  
   ```  
3. Frontend setup:  
   ```bash
   cd ../client  
   npm install  
   ```  
4. Run both servers (from root directory):  
   ```bash
   npm run dev   # or use concurrently to start server + client together  
   ```  
5. Open your browser and go to `http://localhost:<frontend-port>` to access ShopDeal.

## Usage  
- Sign up or log in to your account.  
- Paste an e-commerce product URL and click **“Track Price”**.  
- The product gets added to your tracking list.  
- Whenever there is a price change, you’ll see an alert inside your dashboard.  
- Alerts display messages like “Price dropped from ₹X to ₹Y”.  

> 💡 You can check the [Demo Video](#demo) for a step-by-step walkthrough of signup, adding products, and viewing alerts.

## Demo  
[Watch the working demo of ShopDeal on Google Drive 🎥](https://drive.google.com/file/d/1L90i_O6w-HaBOuS-jU5qZ4AQXREMThdk/view?usp=sharing)

## Challenges & Learnings  
- Dealing with API errors and scraping inconsistencies  
- Handling authentication, user sessions, and secure password management  
- Ensuring seamless integration between frontend and backend  
- Managing database connection issues and data consistency  

Through building ShopDeal, I learned how to design and implement a full-stack application from scratch and gained practical experience with REST APIs, state management, user flows, and asynchronous tasks.

## Future Improvements  
- Add support for multiple e-commerce websites and improve scraping logic for reliability  
- Implement email/SMS notifications for price drops (in addition to dashboard alerts)  
- Add pagination or filtering for tracked products and alerts  


## Credits  
- Project developed solely by **Bipasha**  
- Inspired by personal experience of tracking online product prices and needing a better way to automate alerts  


