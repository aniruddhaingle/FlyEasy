const mongoose = require('mongoose');

async function test() {
  await mongoose.connect('mongodb://127.0.0.1:27017/flyeasy');
  const Flight = require('./Backend/src/models/Flight');

  const from = "Paris (CDG)";
  const to = "Mumbai (BOM)";

  const parseLocation = (str) => {
    if (!str) return null;
    const match = str.match(/\(([^)]+)\)/);
    return match ? { code: match[1], city: str.replace(/\([^)]+\)/g, '').trim() } : { code: null, city: str.trim() };
  };

  const query = {};

  if (from) {
    const parsed = parseLocation(from);
    query.$or = parsed.code 
      ? [{ fromCode: { $regex: `^${parsed.code}$`, $options: 'i' } }] 
      : [{ from: { $regex: parsed.city, $options: 'i' } }, { fromCode: { $regex: parsed.city, $options: 'i' } }];
  }

  if (to) {
    const parsed = parseLocation(to);
    const toFilter = parsed.code 
      ? [{ toCode: { $regex: `^${parsed.code}$`, $options: 'i' } }] 
      : [{ to: { $regex: parsed.city, $options: 'i' } }, { toCode: { $regex: parsed.city, $options: 'i' } }];
    query.$and = query.$and || [];
    query.$and.push({ $or: toFilter });
  }

  console.log("Constructed query:", JSON.stringify(query, null, 2));

  const count = await Flight.countDocuments(query);
  console.log("Direct match count:", count);

  process.exit();
}
test().catch(console.error);
