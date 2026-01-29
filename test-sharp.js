const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const inputPath = path.join(__dirname, 'public', 'uploads', 'product_1767606722035_j51b6fejc8b.jpeg');
const outputPath = path.join(__dirname, 'test-optimized.webp');

async function testSharp() {
    try {
        if (!fs.existsSync(inputPath)) {
            console.error(`Input file not found: ${inputPath}`);
            return;
        }
        await sharp(inputPath)
            .resize(200)
            .toFile(outputPath);
        console.log('Sharp optimization OK!');
        fs.unlinkSync(outputPath);
    } catch (err) {
        console.error(`Sharp error: ${err.message}`);
    }
}

testSharp();
