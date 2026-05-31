const fs = require('fs');

const realHotelImages = {
  "The Taj Mahal Palace": "upload.wikimedia.org/wikipedia/commons/thumb/0/09/Mumbai_Aug_2018_%2843397784544%29.jpg/1280px-Mumbai_Aug_2018_%2843397784544%29.jpg",
  "Trident Nariman Point": "upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Trident%2C_Nariman_Point%2C_Mumbai.jpg/800px-Trident%2C_Nariman_Point%2C_Mumbai.jpg",
  "JW Marriott Mumbai Juhu": "upload.wikimedia.org/wikipedia/commons/thumb/6/6f/JW_Marriott_Mumbai_Juhu.jpg/800px-JW_Marriott_Mumbai_Juhu.jpg",
  "The Leela Palace": "upload.wikimedia.org/wikipedia/commons/thumb/9/9b/The_Leela_Palace_New_Delhi_-_Panorama.jpg/1280px-The_Leela_Palace_New_Delhi_-_Panorama.jpg",
  "Taj Palace New Delhi": "upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Taj_Palace_Hotel%2C_New_Delhi.jpg/800px-Taj_Palace_Hotel%2C_New_Delhi.jpg",
  "Radisson Blu Plaza Delhi": "upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Radisson_Blu_Plaza_Delhi.jpg/800px-Radisson_Blu_Plaza_Delhi.jpg",
  "The Leela Palace Bangalore": "upload.wikimedia.org/wikipedia/commons/thumb/4/4e/The_Leela_Palace_Bangalore.jpg/800px-The_Leela_Palace_Bangalore.jpg",
  "Taj West End": "upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Taj_West_End%2C_Bangalore.jpg/800px-Taj_West_End%2C_Bangalore.jpg",
  "ITC Gardenia": "upload.wikimedia.org/wikipedia/commons/thumb/5/5e/ITC_Gardenia_Bengaluru.jpg/800px-ITC_Gardenia_Bengaluru.jpg",
  "Taj Exotica Resort & Spa": "upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Taj_Exotica_Goa.jpg/800px-Taj_Exotica_Goa.jpg",
  "W Goa": "upload.wikimedia.org/wikipedia/commons/thumb/c/c8/W_Goa_Hotel.jpg/800px-W_Goa_Hotel.jpg",
  "Zostel Goa": "upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Zostel_Goa.jpg/800px-Zostel_Goa.jpg",
  "ITC Grand Chola": "upload.wikimedia.org/wikipedia/commons/thumb/c/c0/ITC_Grand_Chola_Hotel.jpg/1280px-ITC_Grand_Chola_Hotel.jpg",
  "Taj Connemara": "upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Taj_Connemara_Chennai.jpg/800px-Taj_Connemara_Chennai.jpg",
  "Taj Falaknuma Palace": "upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Falaknuma_Palace_compound.jpg/1280px-Falaknuma_Palace_compound.jpg",
  "Novotel Hyderabad Convention Centre": "upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Novotel_Hyderabad_Convention_Centre.jpg/800px-Novotel_Hyderabad_Convention_Centre.jpg",
  "The Oberoi Grand": "upload.wikimedia.org/wikipedia/commons/thumb/2/25/Oberoi_Grand_Hotel_Kolkata.jpg/1280px-Oberoi_Grand_Hotel_Kolkata.jpg",
  "ITC Sonar": "upload.wikimedia.org/wikipedia/commons/thumb/0/0b/ITC_Sonar_Kolkata.jpg/800px-ITC_Sonar_Kolkata.jpg",
  "Rambagh Palace": "upload.wikimedia.org/wikipedia/commons/thumb/5/52/Rambagh_Palace.jpg/1280px-Rambagh_Palace.jpg",
  "Fairmont Jaipur": "upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Fairmont_Jaipur_Hotel.jpg/800px-Fairmont_Jaipur_Hotel.jpg",
  "Jehan Numa Palace Hotel": "upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Jehan_Numa_Palace_Bhopal.jpg/800px-Jehan_Numa_Palace_Bhopal.jpg",
  "Courtyard by Marriott Bhopal": "upload.wikimedia.org/wikipedia/commons/thumb/9/93/Courtyard_by_Marriott_logo.svg/800px-Courtyard_by_Marriott_logo.svg.png",
  "Noor-Us-Sabah Palace": "upload.wikimedia.org/wikipedia/commons/thumb/3/30/Noor-Us-Sabah_Palace_Bhopal.jpg/800px-Noor-Us-Sabah_Palace_Bhopal.jpg",
  "Burj Al Arab Jumeirah": "upload.wikimedia.org/wikipedia/commons/thumb/2/26/Burj_Al_Arab%2C_Dubai%2C_by_Joi_Ito_Dec2007.jpg/800px-Burj_Al_Arab%2C_Dubai%2C_by_Joi_Ito_Dec2007.jpg",
  "Atlantis The Palm": "upload.wikimedia.org/wikipedia/commons/thumb/0/04/Atlantis_The_Palm.jpg/1280px-Atlantis_The_Palm.jpg",
  "The Savoy": "upload.wikimedia.org/wikipedia/commons/thumb/a/a2/The_Savoy_Hotel%2C_London.jpg/1280px-The_Savoy_Hotel%2C_London.jpg",
  "The Ritz London": "upload.wikimedia.org/wikipedia/commons/thumb/7/7e/The_Ritz_London.jpg/800px-The_Ritz_London.jpg"
};

let mockData = fs.readFileSync('data/mockData.ts', 'utf8');
let seedData = fs.readFileSync('../../Backend/src/seed.js', 'utf8');

for (const [name, rawUrl] of Object.entries(realHotelImages)) {
  const proxiedUrl = `https://wsrv.nl/?url=${rawUrl}&w=600&output=webp`;
  const nameEscaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // Replace in mockData.ts
  const regexMock = new RegExp(`(name:\\s*'${nameEscaped}'[\\s\\S]*?image:\\s*')[^']+(')`, 'g');
  mockData = mockData.replace(regexMock, `$1${proxiedUrl}$2`);

  // Replace in seed.js
  const regexSeed = new RegExp(`("name":\\s*"${nameEscaped}"[\\s\\S]*?"image":\\s*")[^"]+(")`, 'g');
  seedData = seedData.replace(regexSeed, `$1${proxiedUrl}$2`);
}

fs.writeFileSync('data/mockData.ts', mockData);
fs.writeFileSync('../../Backend/src/seed.js', seedData);

console.log('✅ Synchronized all hotels with real proxied Wikipedia images!');
