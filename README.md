<<<<<<< HEAD
# STEGNATOR WebApp

A Node.js & Express web application powered by the custom `STEGNATOR` LSB (Least Significant Bit) steganography library. Hide UTF-8 text messages inside images and decode hidden messages from stegnated PNGs.

## Features

- **Encode (Stegnate):** Upload any supported image (PNG, JPG, WebP, etc.) and embed a secret UTF-8 message into the RGB channels' least significant bits. Non-PNG images are automatically converted to PNG.
- **Decode:** Upload a stegnated PNG image to extract and display the hidden message.
- **Drag & Drop UI:** Clean web interface with image preview, one-click PNG download, and copy-to-clipboard.

## Project Structure

```text
stegnator-webapp/
├── public/
│   ├── index.html      # Web UI
│   ├── style.css       # Styling
│   └── app.js          # Frontend logic
├── src/
│   ├── server.js       # Express server & API routes (/api/encode, /api/decode)
│   └── stegnator.js    # Custom STEGNATOR library
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- npm

### Installation & Running

```bash
npm install
npm start
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

## API Endpoints

- `POST /api/encode` — Multipart form data with `image` (file) and `message` (string). Returns the stegnated PNG file as a download.
- `POST /api/decode` — Multipart form data with `image` (PNG file). Returns JSON `{ "message": "..." }`.

## Pushing to Git

```bash
git init
git add .
git commit -m "Initial commit: STEGNATOR webapp"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```
=======
# STEGNATOR
a steganography web-app 
>>>>>>> b1aecf0743ec8ffb57df728ce714f6f47243a632
