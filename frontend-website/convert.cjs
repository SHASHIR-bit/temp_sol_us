const fs = require('fs');
const path = require('path');

function styleStringToObject(styleStr) {
    if (!styleStr) return "{}";
    const rules = styleStr.split(';').filter(rule => rule.trim() !== '');
    const obj = {};
    for (let rule of rules) {
        const parts = rule.split(':');
        if (parts.length >= 2) {
            let key = parts[0].trim().replace(/-([a-z])/g, (g) => g[1].toUpperCase());
            let val = parts.slice(1).join(':').trim();
            // Handle values that are numbers vs strings
            obj[key] = val;
        }
    }
    return JSON.stringify(obj);
}

function convertHtmlToJsx(html) {
    let jsx = html;
    
    // Replace class= with className=
    jsx = jsx.replace(/class=/g, 'className=');
    // Replace for= with htmlFor=
    jsx = jsx.replace(/ for=/g, ' htmlFor=');
    
    // Replace style="xxx" with style={{xxx}}
    jsx = jsx.replace(/style="([^"]*)"/g, (match, p1) => {
        return `style={${styleStringToObject(p1)}}`;
    });
    
    // Self close img, br, hr, input, link, meta
    jsx = jsx.replace(/<img([^>]*?)(?<!\/)>/gi, '<img$1 />');
    jsx = jsx.replace(/<input([^>]*?)(?<!\/)>/gi, '<input$1 />');
    jsx = jsx.replace(/<br([^>]*?)(?<!\/)>/gi, '<br$1 />');
    jsx = jsx.replace(/<hr([^>]*?)(?<!\/)>/gi, '<hr$1 />');
    
    // Replace <!-- --> with {/* */}
    jsx = jsx.replace(/<!--([\s\S]*?)-->/g, '{/* $1 */}');
    
    return jsx;
}

const filesToConvert = [
    { src: 'index.html', dest: 'Home.jsx' },
    { src: 'about.html', dest: 'About.jsx' },
    { src: 'service.html', dest: 'Services.jsx' },
    { src: 'product.html', dest: 'Products.jsx' },
    { src: 'careers.html', dest: 'Careers.jsx' },
    { src: 'contact.html', dest: 'Contact.jsx' },
];

const srcDir = path.join(__dirname, '..', 'Solvency.us');
const destDir = path.join(__dirname, 'src', 'pages');

filesToConvert.forEach(file => {
    const srcPath = path.join(srcDir, file.src);
    const destPath = path.join(destDir, file.dest);
    
    if (fs.existsSync(srcPath)) {
        let html = fs.readFileSync(srcPath, 'utf8');
        
        // Extract content between <!-- Navbar End --> and <!-- Footer Start -->
        // Some pages might not have exactly this, let's extract body content minus nav and footer
        let startMatch = html.match(/<!-- Navbar End -->/);
        let endMatch = html.match(/<!-- Footer Start -->/);
        
        if (startMatch && endMatch) {
            let content = html.substring(startMatch.index + startMatch[0].length, endMatch.index);
            let jsx = convertHtmlToJsx(content);
            
            // If careers page, change the apply link
            if (file.src === 'careers.html') {
                jsx = jsx.replace(/href="[^"]*careerDataEmail[^"]*"/g, 'href="http://localhost:5173/careers" target="_blank" rel="noreferrer"');
            }

            const componentName = file.dest.replace('.jsx', '');
            const componentCode = `import React from 'react';
import { Link } from 'react-router-dom';

export default function ${componentName}() {
    return (
        <>
            ${jsx}
        </>
    );
}
`;
            fs.writeFileSync(destPath, componentCode);
            console.log(`Converted ${file.src} to ${file.dest}`);
        } else {
            console.error(`Could not find Navbar/Footer bounds in ${file.src}`);
        }
    }
});
