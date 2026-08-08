const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Village = require('../models/Village');

const JSON_FILE = path.join(__dirname, '..', 'data', 'villages.json');

function isMongoConnected() {
  return mongoose.connection && mongoose.connection.readyState === 1;
}

function readJsonFile() {
  if (!fs.existsSync(JSON_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(JSON_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading JSON storage file:', err);
    return [];
  }
}

function writeJsonFile(data) {
  try {
    const dir = path.dirname(JSON_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(JSON_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing JSON storage file:', err);
  }
}

const Storage = {
  async getAllVillages() {
    if (isMongoConnected()) {
      return await Village.find({}).lean();
    }
    return readJsonFile();
  },

  async findVillageByName(district, mandal, villageName) {
    const dStr = String(district || '').trim();
    const mStr = String(mandal || '').trim();
    const vStr = String(villageName || '').trim();

    if (isMongoConnected()) {
      return await Village.findOne({
        District: { $regex: new RegExp(`^${dStr}$`, 'i') },
        Mandal: { $regex: new RegExp(`^${mStr}$`, 'i') },
        Village: { $regex: new RegExp(`^${vStr}$`, 'i') }
      }).lean();
    }
    const list = readJsonFile();
    return list.find(v =>
      String(v.District || '').toLowerCase() === dStr.toLowerCase() &&
      String(v.Mandal || '').toLowerCase() === mStr.toLowerCase() &&
      String(v.Village || '').toLowerCase() === vStr.toLowerCase()
    );
  },

  async getVillageById(id) {
    if (isMongoConnected()) {
      return await Village.findById(id).lean();
    }
    const list = readJsonFile();
    return list.find(v => String(v._id) === String(id) || String(v.id) === String(id));
  },

  async saveOrUpdateVillage(villageData) {
    const d = String(villageData.District || '').trim();
    const m = String(villageData.Mandal || '').trim();
    const v = String(villageData.Village || '').trim();

    if (isMongoConnected()) {
      const updated = await Village.findOneAndUpdate(
        { District: d, Mandal: m, Village: v },
        { ...villageData, District: d, Mandal: m, Village: v, updatedAt: new Date() },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      ).lean();
      return updated;
    }

    let list = readJsonFile();
    const existingIndex = list.findIndex(item =>
      String(item.District || '').toLowerCase() === d.toLowerCase() &&
      String(item.Mandal || '').toLowerCase() === m.toLowerCase() &&
      String(item.Village || '').toLowerCase() === v.toLowerCase()
    );

    const now = new Date().toISOString();
    let record;

    if (existingIndex >= 0) {
      record = {
        ...list[existingIndex],
        ...villageData,
        District: d,
        Mandal: m,
        Village: v,
        updatedAt: now
      };
      list[existingIndex] = record;
    } else {
      record = {
        _id: `vil_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        ...villageData,
        District: d,
        Mandal: m,
        Village: v,
        createdAt: now,
        updatedAt: now
      };
      list.push(record);
    }

    writeJsonFile(list);
    return record;
  },

  async deleteVillage(id) {
    if (isMongoConnected()) {
      await Village.findByIdAndDelete(id);
      return true;
    }
    let list = readJsonFile();
    const initialLen = list.length;
    list = list.filter(v => String(v._id) !== String(id) && String(v.id) !== String(id));
    writeJsonFile(list);
    return list.length < initialLen;
  },

  async bulkUpsertVillages(villagesArray) {
    if (isMongoConnected()) {
      const bulkOps = villagesArray.map(item => ({
        updateOne: {
          filter: { District: item.District, Mandal: item.Mandal, Village: item.Village },
          update: { $set: { ...item, updatedAt: new Date() } },
          upsert: true
        }
      }));
      await Village.bulkWrite(bulkOps);
      return await Village.find({}).lean();
    }

    let list = readJsonFile();
    const map = new Map();
    list.forEach(v => map.set(`${String(v.District || '').toLowerCase()}_${String(v.Mandal || '').toLowerCase()}_${String(v.Village || '').toLowerCase()}`, v));

    const now = new Date().toISOString();
    villagesArray.forEach(item => {
      const itemD = String(item.District || '').trim();
      const itemM = String(item.Mandal || '').trim();
      const itemV = String(item.Village || '').trim();
      const key = `${itemD.toLowerCase()}_${itemM.toLowerCase()}_${itemV.toLowerCase()}`;

      const safeItem = { ...item, District: itemD, Mandal: itemM, Village: itemV };

      if (map.has(key)) {
        const existing = map.get(key);
        map.set(key, { ...existing, ...safeItem, updatedAt: now });
      } else {
        const _id = `vil_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
        map.set(key, { _id, ...safeItem, createdAt: now, updatedAt: now });
      }
    });

    const newList = Array.from(map.values());
    writeJsonFile(newList);
    return newList;
  }
};

module.exports = Storage;
