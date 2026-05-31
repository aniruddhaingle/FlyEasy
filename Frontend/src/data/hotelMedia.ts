export interface HotelMedia {
  photos: string[];
  roomPhotos: string[];
  facilityPhotos: string[];
  sourceUrl?: string;
  sourceLabel: string;
  credit?: string;
  license?: string;
  representative?: boolean;
}

const commonsPhoto = (fileName: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=1400`;

const commonsSource = (fileName: string) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(fileName)}`;

const unsplash = (photoId: string, width = 1200) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=80`;

const representativeExteriors = [
  unsplash('photo-1566073771259-6a8506099945'),
  unsplash('photo-1520250497591-112f2f40a3f4'),
  unsplash('photo-1582719508461-905c673771fd'),
  unsplash('photo-1571896349842-33c89424de2d'),
  unsplash('photo-1596394516093-501ba68a0ba6'),
];

const roomGallery = [
  unsplash('photo-1590490360182-c33d955e41f2'),
  unsplash('photo-1611892440504-42a792e24d32'),
  unsplash('photo-1582719478250-c8940026e632'),
  unsplash('photo-1591088398332-8a7791972843'),
];

const facilityGallery = [
  unsplash('photo-1571896349842-33c89424de2d'),
  unsplash('photo-1414235077428-338989a2e8c0'),
  unsplash('photo-1544161515-4ab6ce6db874'),
  unsplash('photo-1571019613454-1cb2f99b2d8b'),
];

const rotate = (images: string[], offset: number) =>
  images.map((_, index) => images[(index + offset) % images.length]);

const licensedProperty = (
  fileNames: string[],
  credit: string,
  license: string,
  variant: number,
): HotelMedia => ({
  photos: fileNames.map(commonsPhoto),
  roomPhotos: rotate(roomGallery, variant),
  facilityPhotos: rotate(facilityGallery, variant),
  sourceUrl: commonsSource(fileNames[0]),
  sourceLabel: 'Property exterior: Wikimedia Commons',
  credit,
  license,
});

const demoProperty = (variant: number): HotelMedia => ({
  photos: [representativeExteriors[variant % representativeExteriors.length]],
  roomPhotos: rotate(roomGallery, variant),
  facilityPhotos: rotate(facilityGallery, variant),
  sourceLabel: 'Curated demo gallery',
  representative: true,
});

// The exterior is property-specific where a reusable source is available.
// Interior and facility photographs build a complete localhost demo gallery.
const hotelMedia: Record<string, HotelMedia> = {
  'The Taj Mahal Palace|Mumbai': licensedProperty(['The Taj Mahal Palace Hotel.jpg'], 'Vikramjit Kakati', 'CC BY-SA 3.0', 0),
  'Trident Nariman Point|Mumbai': licensedProperty(['Oberoi Trident, Nariman Point.jpg'], 'Glaeronius', 'CC BY-SA 3.0', 1),
  'JW Marriott Mumbai Juhu|Mumbai': licensedProperty(['Juhu Aerodrome and JW Marriott Mumbai Juhu P 20181005 161601 2.jpg'], 'Sumita Roy Dutta', 'CC BY-SA 4.0', 2),
  'The Leela Palace|Delhi': demoProperty(0),
  'Taj Palace|Delhi': demoProperty(1),
  'Radisson Blu Plaza|Delhi': demoProperty(2),
  'The Leela Palace|Bangalore': demoProperty(3),
  'Taj West End|Bangalore': licensedProperty(['Taj West End Bangalore.jpg', 'Heritage Block, the Taj West End, Bangalore.jpg'], 'Thejeshgn / Taj Hotels', 'CC BY-SA 4.0 / CC BY-SA 3.0', 3),
  'ITC Gardenia|Bangalore': demoProperty(4),
  'Taj Exotica Resort & Spa|Goa': licensedProperty(['Fountain at Taj Exotica Goa, 2010.JPG'], 'Jagadhatri', 'CC BY-SA 3.0', 0),
  'W Goa|Goa': demoProperty(3),
  'Zostel Goa|Goa': demoProperty(1),
  'ITC Grand Chola|Chennai': licensedProperty(['Chola heritage art at ITC Chola.jpg'], 'Wikimedia Commons contributor', 'See source', 2),
  'Taj Connemara|Chennai': licensedProperty(['Hotel Taj Connemara, Chennai, India.jpg'], 'Mark Fahey', 'See source', 3),
  'Taj Falaknuma Palace|Hyderabad': licensedProperty(['Taj Falaknuma Palace.jpg', 'Falaknuma Palace.jpg'], 'Rachna 13 / Kiwi Collection', 'CC BY-SA 3.0 / CC0 1.0', 0),
  'Novotel Hyderabad Convention Centre|Hyderabad': demoProperty(4),
  'The Oberoi Grand|Kolkata': licensedProperty(['Oberoi Grand - Kolkata 2011-09-18 00601.jpg'], 'Biswarup Ganguly', 'CC BY 3.0', 1),
  'ITC Sonar|Kolkata': demoProperty(2),
  'Rambagh Palace|Jaipur': licensedProperty(['Rambagh Palace Jaipur courtyard, July 2016.jpg'], 'Sunnya343', 'CC BY-SA 4.0', 3),
  'Fairmont Jaipur|Jaipur': demoProperty(4),
  'Jehan Numa Palace Hotel|Bhopal': demoProperty(0),
  'Courtyard by Marriott Bhopal|Bhopal': demoProperty(1),
  'Noor-Us-Sabah Palace|Bhopal': demoProperty(2),
  'Burj Al Arab Jumeirah|Dubai': licensedProperty(['Burj al arab (35670976305).jpg'], 'Hungarian Snow', 'CC BY-SA 2.0', 3),
  'Atlantis The Palm|Dubai': licensedProperty(['The Atlantis (5519695758).jpg'], 'Wikimedia Commons contributor', 'See source', 0),
  'The Savoy|London': licensedProperty(['Savoy Hotel, London.jpg'], 'ChrisO', 'See source', 1),
  'The Ritz London|London': licensedProperty(['2017 The Ritz London.jpg'], 'Jordiferrer', 'CC BY-SA 4.0', 2),
};

export const getHotelMedia = (name: string, city: string): HotelMedia =>
  hotelMedia[`${name}|${city}`] || demoProperty(0);
