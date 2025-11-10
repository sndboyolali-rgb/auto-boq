# auto-boq

Template project: Auto BOQ form filler using Node.js + Puppeteer.
Ready to deploy to Render.com (see instructions below).

## Quick start (local)
1. `npm install`
2. `mkdir uploads outputs`
3. `node index.js`
4. Open `http://localhost:10000`

## Deploy to Render
- Push this repo to GitHub.
- Create a new Web Service on Render, connect the repo.
- Build command: `npm install`
- Start command: `node index.js`
- Set environment variable: `PORT=10000`

## Included sample
- `sample_target/index.html` : simple static form you can use to test the automation locally.
- `sample-data/sample.csv` : sample CSV you can upload.
