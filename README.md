# ⏱️ ChronosHR - Frontend Application

This is the React frontend web application for **ChronosHR**, built using modern web development standards. It acts as an interactive administrative dashboard and employee self-service portal for tracking attendance, managing records, and coordinating operations.

---

## ⚡ Quick Start

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (v18.x or later) installed.

### 2. Installation
Navigate to this folder and install the required npm packages:
```bash
npm install
```

### 3. Environment Variables Config
Create a `.env` file in this directory and specify your Telegram bot's username (without the `@` symbol) so that employees can easily access the bot from the dashboard links:
```ini
VITE_BOT_USERNAME=ChronosHR_Bot
```

### 4. Running the Development Server
Launch the local Vite server:
```bash
npm run start
```
Once started, open [http://localhost:5173](http://localhost:5173) in your web browser.

---

## 🛠️ Build and Deploy

To compile the application into lightweight, highly optimized, browser-ready static assets:
```bash
npm run build
```
This output is saved to the `/dist` directory, which can be deployed to static hosting providers like Netlify, Vercel, AWS S3, or Nginx.

To preview the production bundle locally:
```bash
npm run preview
```

---

## 📐 Technology Stack
*   **React 19**: Responsive component architecture.
*   **Vite 8**: Ultra-fast hot module replacement (HMR) bundler.
*   **Tailwind CSS 4**: Seamless modular styling.
*   **Axios**: Secure, configuration-based HTTP communications with backend APIs.
*   **React Router v7**: Declarative, client-side routing.
*   **Lucide React**: Premium icon assets.

> [!NOTE]
> For instructions on setting up the MySQL database, Node.js backend server, and Telegram Bot integration, refer to the [Root README.md](../README.md).
