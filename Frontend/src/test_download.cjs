const fs = require('fs');
const https = require('https');

const downloadImage = (url, filepath) => {
    return new Promise((resolve, reject) => {
        https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
            if (res.statusCode === 200) {
                const file = fs.createWriteStream(filepath);
                res.pipe(file);
                file.on('finish', () => {
                    file.close();
                    resolve(filepath);
                });
            } else if (res.statusCode === 301 || res.statusCode === 302) {
                downloadImage(res.headers.location, filepath).then(resolve).catch(reject);
            } else {
                reject(new Error(`Failed to get '${url}' (${res.statusCode})`));
            }
        }).on('error', (err) => {
            fs.unlink(filepath, () => reject(err));
        });
    });
};

const run = async () => {
    try {
        await downloadImage('https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Mumbai_Aug_2018_%2843397784544%29.jpg/1280px-Mumbai_Aug_2018_%2843397784544%29.jpg', 'test.jpg');
        console.log('Downloaded successfully');
    } catch (e) {
        console.error(e);
    }
};

run();
