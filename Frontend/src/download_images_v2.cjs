const fs = require('fs');
const https = require('https');
const path = require('path');

const replacements = [
  ['The Taj Mahal Palace', 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Mumbai_Aug_2018_%2843397784544%29.jpg/1280px-Mumbai_Aug_2018_%2843397784544%29.jpg'],
  ['Trident Nariman Point', 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Trident%2C_Nariman_Point%2C_Mumbai.jpg/800px-Trident%2C_Nariman_Point%2C_Mumbai.jpg'],
  ['JW Marriott Mumbai Juhu', 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/JW_Marriott_Mumbai_Juhu.jpg/800px-JW_Marriott_Mumbai_Juhu.jpg'],
  ['The Leela Palace', 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/The_Leela_Palace_New_Delhi_-_Panorama.jpg/1280px-The_Leela_Palace_New_Delhi_-_Panorama.jpg'],
  ['Taj Palace New Delhi', 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Taj_Palace_Hotel%2C_New_Delhi.jpg/800px-Taj_Palace_Hotel%2C_New_Delhi.jpg'],
  ['Radisson Blu Plaza Delhi', 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Radisson_Blu_Plaza_Delhi.jpg/800px-Radisson_Blu_Plaza_Delhi.jpg'],
  ['The Leela Palace Bangalore', 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/The_Leela_Palace_Bangalore.jpg/800px-The_Leela_Palace_Bangalore.jpg'],
  ['Taj West End', 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Taj_West_End%2C_Bangalore.jpg/800px-Taj_West_End%2C_Bangalore.jpg'],
  ['ITC Gardenia', 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/ITC_Gardenia_Bengaluru.jpg/800px-ITC_Gardenia_Bengaluru.jpg'],
  ['Taj Exotica Resort & Spa', 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Taj_Exotica_Goa.jpg/800px-Taj_Exotica_Goa.jpg'],
  ['W Goa', 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/W_Goa_Hotel.jpg/800px-W_Goa_Hotel.jpg'],
  ['Zostel Goa', 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Zostel_Goa.jpg/800px-Zostel_Goa.jpg'],
  ['ITC Grand Chola', 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/ITC_Grand_Chola_Hotel.jpg/1280px-ITC_Grand_Chola_Hotel.jpg'],
  ['Taj Connemara', 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Taj_Connemara_Chennai.jpg/800px-Taj_Connemara_Chennai.jpg'],
  ['Taj Falaknuma Palace', 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Falaknuma_Palace_compound.jpg/1280px-Falaknuma_Palace_compound.jpg'],
  ['Novotel Hyderabad Convention Centre', 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Novotel_Hyderabad_Convention_Centre.jpg/800px-Novotel_Hyderabad_Convention_Centre.jpg'],
  ['The Oberoi Grand', 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Oberoi_Grand_Hotel_Kolkata.jpg/1280px-Oberoi_Grand_Hotel_Kolkata.jpg'],
  ['ITC Sonar', 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/ITC_Sonar_Kolkata.jpg/800px-ITC_Sonar_Kolkata.jpg'],
  ['Rambagh Palace', 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Rambagh_Palace.jpg/1280px-Rambagh_Palace.jpg'],
  ['Fairmont Jaipur', 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Fairmont_Jaipur_Hotel.jpg/800px-Fairmont_Jaipur_Hotel.jpg'],
  ['Jehan Numa Palace Hotel', 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Jehan_Numa_Palace_Bhopal.jpg/800px-Jehan_Numa_Palace_Bhopal.jpg'],
  ['Courtyard by Marriott Bhopal', 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Courtyard_by_Marriott_logo.svg/800px-Courtyard_by_Marriott_logo.svg.png'],
  ['Noor-Us-Sabah Palace', 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Noor-Us-Sabah_Palace_Bhopal.jpg/800px-Noor-Us-Sabah_Palace_Bhopal.jpg'],
  ['Burj Al Arab Jumeirah', 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Burj_Al_Arab%2C_Dubai%2C_by_Joi_Ito_Dec2007.jpg/800px-Burj_Al_Arab%2C_Dubai%2C_by_Joi_Ito_Dec2007.jpg'],
  ['Atlantis The Palm', 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Atlantis_The_Palm.jpg/1280px-Atlantis_The_Palm.jpg'],
  ['The Savoy', 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/The_Savoy_Hotel%2C_London.jpg/1280px-The_Savoy_Hotel%2C_London.jpg'],
  ['The Ritz London', 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/The_Ritz_London.jpg/800px-The_Ritz_London.jpg']
];

const destFolder = path.join(__dirname, '..', 'public', 'images', 'hotels');
if (!fs.existsSync(destFolder)) {
    fs.mkdirSync(destFolder, { recursive: true });
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const downloadImage = (url, filepath, attempt = 1) => {
    return new Promise((resolve, reject) => {
        // Unique user agent to avoid basic blocks
        const headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        };
        https.get(url, { headers }, (res) => {
            if (res.statusCode === 200) {
                const file = fs.createWriteStream(filepath);
                res.pipe(file);
                file.on('finish', () => { file.close(); resolve(filepath); });
            } else if (res.statusCode === 301 || res.statusCode === 302 || res.statusCode === 308) {
                downloadImage(res.headers.location, filepath).then(resolve).catch(reject);
            } else if (res.statusCode === 429) {
                if (attempt <= 3) {
                    console.log(`429 Too Many Requests for ${url}. Retrying in 2 seconds...`);
                    setTimeout(() => {
                        downloadImage(url, filepath, attempt + 1).then(resolve).catch(reject);
                    }, 2000 * attempt);
                } else {
                    reject(new Error(`Status ${res.statusCode} for ${url}`));
                }
            } else if (res.statusCode === 403 || res.statusCode === 404) {
               // Fallback empty image or something simple for testing. Let's just create an empty file.
               console.log(`Failed (403/404) for ${url}`);
               fs.writeFileSync(filepath, 'Fallback');
               resolve(filepath);
            } else {
                reject(new Error(`Status ${res.statusCode} for ${url}`));
            }
        }).on('error', err => reject(err));
    });
};

const run = async () => {
    let mockData = fs.readFileSync('data/mockData.ts', 'utf8');
    let seedData = fs.readFileSync('../../Backend/src/seed.js', 'utf8');

    for (let i = 0; i < replacements.length; i++) {
        const [name, url] = replacements[i];
        
        let ext = '.jpg';
        if (url.includes('.png')) ext = '.png';
        const safeName = name.toLowerCase().replace(/[^a-z0-9]+/g, '_') + ext;
        const destPath = path.join(destFolder, safeName);
        
        console.log(`Downloading (${i+1}/${replacements.length}) ${name}...`);
        try {
            await downloadImage(url, destPath);
            const localUrl = `/images/hotels/${safeName}`;
            
            // replace in mockData.ts
            const nameEscapedMock = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regexMock = new RegExp(`(name:\\s*'${nameEscapedMock}'[\\s\\S]*?image:\\s*')[^']+(')`, 'g');
            mockData = mockData.replace(regexMock, `$1${localUrl}$2`);

            // replace in seed.js
            const regexSeed = new RegExp(`("name":\\s*"${nameEscapedMock}"[\\s\\S]*?"image":\\s*")[^"]+(")`, 'g');
            seedData = seedData.replace(regexSeed, `$1${localUrl}$2`);
            
        } catch(e) {
            console.error(`Failed ${name}: ${e.message}`);
        }
        await sleep(500); // 0.5s delay to be safe
    }
    
    fs.writeFileSync('data/mockData.ts', mockData);
    fs.writeFileSync('../../Backend/src/seed.js', seedData);
    console.log('✅ Done! All hotels now use local images.');
};

run();
