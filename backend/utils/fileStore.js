// Keeps a copy of every upload in MongoDB (GridFS): hosts such as Render wipe the local disk on
// each deploy. Local disk stays the fast path; a missing file is restored from the database.
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { pipeline } = require('stream/promises');

const BUCKET = 'uploads';
// Free Atlas clusters stop accepting ALL writes when full, so copies stop at this size.
const LIMIT_BYTES = (Number(process.env.UPLOADS_DB_LIMIT_MB) || 300) * 1024 * 1024;

const ready = () => mongoose.connection.readyState === 1;
const bucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: BUCKET });

async function usedBytes() {
  const [row] = await mongoose.connection.db.collection(`${BUCKET}.files`)
    .aggregate([{ $group: { _id: null, total: { $sum: '$length' } } }]).toArray();
  return row ? row.total : 0;
}

// Copy a multer file into the database. Never throws: the upload already succeeded on disk.
async function persist(file) {
  try {
    if (!ready()) throw new Error('database not connected');
    if ((await usedBytes()) + file.size > LIMIT_BYTES) {
      console.error(`[files] ${file.filename} NOT backed up: storage limit reached (UPLOADS_DB_LIMIT_MB).`);
      return false;
    }
    await pipeline(
      fs.createReadStream(file.path),
      bucket().openUploadStream(file.filename, { metadata: { contentType: file.mimetype } })
    );
    return true;
  } catch (e) {
    console.error(`[files] backup of ${file.filename} failed:`, e.message);
    return false;
  }
}

// Make sure the file is on local disk; returns its path or null
async function ensureLocal(name, dir) {
  const full = path.join(dir, name);
  if (fs.existsSync(full)) return full;
  if (!ready()) return null;
  const [found] = await bucket().find({ filename: name }).limit(1).toArray();
  if (!found) return null;
  const tmp = `${full}.${process.pid}.${Date.now()}.tmp`;
  try {
    await pipeline(bucket().openDownloadStream(found._id), fs.createWriteStream(tmp));
    await fs.promises.rename(tmp, full);
  } catch (e) {
    await fs.promises.unlink(tmp).catch(() => {});
    if (!fs.existsSync(full)) throw e;
  }
  return full;
}

async function remove(name) {
  try {
    if (!ready()) return;
    for (const f of await bucket().find({ filename: name }).toArray()) await bucket().delete(f._id);
  } catch (e) {
    console.error(`[files] could not delete ${name}:`, e.message);
  }
}

module.exports = { persist, ensureLocal, remove };
