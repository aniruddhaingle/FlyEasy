const fs = require('fs');
const https = require('https');
const path = require('path');

const hotels = [
  'The Taj Mahal Palace Hotel',
  'Trident, Nariman Point',
  'JW Marriott Mumbai Juhu',
  'The Leela Palace New Delhi',
  'Taj Palace, New Delhi',
  'Radisson Blu Plaza Delhi',
  'The Leela Palace Bangalore',
  'Taj West End',
  'ITC Gardenia',
  'Taj Exotica Resort & Spa, Goa',
  'W Goa',
  'Zostel Goa', // might not be on wiki, fallback needed
  'ITC Grand Chola Hotel',
  'Taj Connemara',
  'Taj Falaknuma Palace',
  'Novotel Hyderabad Convention Centre',
  'The Oberoi Grand',
  'ITC Sonar',
  'Rambagh Palace',
  'Fairmont Jaipur',
  'Jehan Numa Palace Hotel',
  'Courtyard by Marriott Bhopal',
  'Noor-Us-Sabah Palace',
  'Burj Al Arab',
  'Atlantis The Palm',
  'Savoy Hotel',
  'The Ritz Hotel, London'
];

const destFolder = path.join(__dirname, '..', 'public', 'images', 'hotels');
if (!fs.existsSync(destFolder)) {
    fs.mkdirSync(destFolder, { recursive: true });
}

const downloadImage = (url, filepath) => {
    return new Promise((resolve, reject) => {
        https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Bot)' } }, (res) => {
            if (res.statusCode === 200) {
                const file = fs.createWriteStream(filepath);
                res.pipe(file);
                file.on('finish', () => { file.close(); resolve(filepath); });
            } else if (res.statusCode === 301 || res.statusCode === 302) {
                downloadImage(res.headers.location, filepath).then(resolve).catch(reject);
            } else {
                reject(new Error(`Status ${res.statusCode} for ${url}`));
            }
        }).on('error', err => reject(err));
    });
};

const getWikiImage = (title) => {
    return new Promise((resolve, reject) => {
        const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=pageimages&format=json&pithumbsize=800`;
        https.get(url, { headers: { 'User-Agent': 'FlyEasyBot/1.0' } }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const result = JSON.parse(data);
                    const pages = result.query.pages;
                    const pageId = Object.keys(pages)[0];
                    if (pageId !== '-1' && pages[pageId].thumbnail) {
                        resolve(pages[pageId].thumbnail.source);
                    } else {
                        resolve(null);
                    }
                } catch (e) { reject(e); }
            });
        });
    });
};

const run = async () => {
    const scrapedUrls = {};
    for (let i = 0; i < hotels.length; i++) {
        let name = hotels[i];
        console.log(`Searching wiki for ${name}...`);
        let imgUrl = await getWikiImage(name);
        if (!imgUrl) {
            // strip some words to see if it works better
            let alternative = name.replace(/ Hotel| Resort| & Spa/g, '');
            imgUrl = await getWikiImage(alternative);
        }
        
        if (imgUrl) {
            const ext = path.extname(new URL(imgUrl).pathname);
            const safeName = name.toLowerCase().replace(/[^a-z0-9]+/g, '_') + ext;
            const destPath = path.join(destFolder, safeName);
            await downloadImage(imgUrl, destPath);
            scrapedUrls[name] = `/images/hotels/${safeName}`;
            console.log(`✅ Downloaded ${name} -> ${safeName}`);
        } else {
            console.log(`❌ Not found: ${name}`);
            // Download a fallback placeholder
            const fallbackUrl = 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/No_Image_Available.jpg/800px-No_Image_Available.jpg';
            const safeName = name.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '.jpg';
            const destPath = path.join(destFolder, safeName);
            await downloadImage(fallbackUrl, destPath);
            scrapedUrls[name] = `/images/hotels/${safeName}`;
        }
        // small delay
        await new Promise(r => setTimeout(r, 200));
    }
    fs.writeFileSync('wiki_urls.json', JSON.stringify(scrapedUrls, null, 2));
    console.log('Finished downloading all wiki images.');
};

run();
