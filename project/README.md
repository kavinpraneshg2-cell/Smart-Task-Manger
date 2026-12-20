# Smart Task Manager

A fast, modern, beginner-friendly task management website built with pure **HTML**, **CSS**, and **JavaScript**.

## Live Demo
- **Netlify:** https://spontaneous-alpaca-ff30a5.netlify.app

## Features
- Responsive website with **Home**, **Features**, **How It Works**, **Dashboard**, **About**, and **Contact** sections
- Live **Total Tasks**, **Completed Tasks**, **Pending Tasks**, and **Completion Rate (%)** stats
- Add, edit, complete, delete, search, and filter tasks by status or priority
- Categories (`Work`, `Study`, `Personal`, `Health`) and due dates with overdue alerts
- Automatic browser **Local Storage** persistence (plus JSON backup export & restore samples)
- Light & soft dark mode toggle

## Project Structure
```text
project/
├── index.html   # Full website layout & modals
├── style.css    # Responsive design, themes & animations
├── script.js    # Task logic, Local Storage & interactions
└── README.md    # Project overview & deployment guide
```

## Run Locally
Double-click `index.html`, or run a local server:
```bash
python -m http.server 8000
```
Then open `http://127.0.0.1:8000`.

## Get a Public Shareable Link (Free)
- **Netlify Drop (fastest, no Git needed):** Visit `https://app.netlify.com/drop` and drag-and-drop this project folder to get an instant `https://...netlify.app` link.
- **GitHub Pages:** Upload `index.html`, `style.css`, and `script.js` to a GitHub repository, then go to **Settings → Pages → Branch: `main` → Save**.
- **Vercel:** Import the folder/repo at `https://vercel.com/new` and click **Deploy**.
