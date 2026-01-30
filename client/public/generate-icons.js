const fs = require('fs');
const path = require('path');

// Simple function to create a basic PNG icon
function createIconData(size) {
  // This creates a minimal valid PNG file with a gradient background
  const canvas = `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#6366f1;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#8b5cf6;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#60a5fa;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#3b82f6;stop-opacity:1" />
    </linearGradient>
  </defs>
  <circle cx="${size/2}" cy="${size/2}" r="${size/2}" fill="url(#grad)"/>
  <path d="M${size/2} ${size*0.15} L${size*0.78} ${size*0.27} L${size*0.78} ${size*0.51} Q${size*0.78} ${size*0.70} ${size/2} ${size*0.84} Q${size*0.22} ${size*0.70} ${size*0.22} ${size*0.51} L${size*0.22} ${size*0.27} Z" fill="white" opacity="0.95"/>
  <path d="M${size/2} ${size*0.23} L${size*0.72} ${size*0.32} L${size*0.72} ${size*0.51} Q${size*0.72} ${size*0.66} ${size/2} ${size*0.77} Q${size*0.28} ${size*0.66} ${size*0.28} ${size*0.51} L${size*0.28} ${size*0.32} Z" fill="url(#grad2)"/>
  <rect x="${size*0.44}" y="${size*0.47}" width="${size*0.12}" height="${size*0.14}" rx="${size*0.015}" fill="white"/>
  <path d="M${size*0.46} ${size*0.47} L${size*0.46} ${size*0.41} Q${size*0.46} ${size*0.37} ${size/2} ${size*0.37} Q${size*0.54} ${size*0.37} ${size*0.54} ${size*0.41} L${size*0.54} ${size*0.47}" stroke="white" stroke-width="${size*0.023}" fill="none" stroke-linecap="round"/>
  <circle cx="${size/2}" cy="${size*0.53}" r="${size*0.015}" fill="#6366f1"/>
  <rect x="${size*0.492}" y="${size*0.53}" width="${size*0.015}" height="${size*0.04}" rx="${size*0.004}" fill="#6366f1"/>
</svg>`;
  
  fs.writeFileSync(path.join(__dirname, `icon${size}.svg`), canvas);
  console.log(`Created icon${size}.svg`);
}

createIconData(192);
createIconData(512);
