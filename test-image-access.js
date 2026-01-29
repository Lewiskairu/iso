const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '.next', 'standalone', 'public', 'uploads', 'product_1767606722035_j51b6fejc8b.jpeg');

try {
    if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        console.log(`File exists! Size: ${stats.size} bytes`);
        console.log(`Permissions: ${stats.mode}`);
    } else {
        console.log(`File NOT found at ${filePath}`);
    }
} catch (err) {
    console.error(`Error checking file: ${err.message}`);
}
