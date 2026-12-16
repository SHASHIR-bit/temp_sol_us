const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function newId() {
  return crypto.randomBytes(12).toString('hex');
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function matchDoc(doc, query) {
  if (!query || Object.keys(query).length === 0) return true;

  if (query.$or && Array.isArray(query.$or)) {
    return query.$or.some(subQuery => matchDoc(doc, subQuery));
  }

  for (const [key, val] of Object.entries(query)) {
    if (key === '$or') continue;

    let docVal = doc[key];
    if (key === '_id' && !docVal && doc.id) docVal = doc.id;
    if (key === 'id' && !docVal && doc._id) docVal = doc._id;

    if (val && typeof val === 'object' && !(val instanceof Date) && !(val instanceof RegExp)) {
      if (val.$ne !== undefined) {
        if (String(docVal ?? '').toLowerCase() === String(val.$ne ?? '').toLowerCase()) {
          return false;
        }
        continue;
      }
      if (val.$regex) {
        const re = new RegExp(val.$regex, val.$options || '');
        if (!re.test(String(docVal ?? ''))) return false;
        continue;
      }
      if (val.$gte !== undefined || val.$lte !== undefined || val.$gt !== undefined || val.$lt !== undefined) {
        if (docVal === undefined || docVal === null || docVal === '') return false;
        const dVal = docVal instanceof Date ? docVal.getTime() : (typeof docVal === 'number' ? docVal : new Date(docVal).getTime());
        if (Number.isNaN(dVal)) return false;
        if (val.$gte !== undefined) {
          const target = val.$gte instanceof Date ? val.$gte.getTime() : (typeof val.$gte === 'number' ? val.$gte : new Date(val.$gte).getTime());
          if (dVal < target) return false;
        }
        if (val.$gt !== undefined) {
          const target = val.$gt instanceof Date ? val.$gt.getTime() : (typeof val.$gt === 'number' ? val.$gt : new Date(val.$gt).getTime());
          if (dVal <= target) return false;
        }
        if (val.$lte !== undefined) {
          const target = val.$lte instanceof Date ? val.$lte.getTime() : (typeof val.$lte === 'number' ? val.$lte : new Date(val.$lte).getTime());
          if (dVal > target) return false;
        }
        if (val.$lt !== undefined) {
          const target = val.$lt instanceof Date ? val.$lt.getTime() : (typeof val.$lt === 'number' ? val.$lt : new Date(val.$lt).getTime());
          if (dVal >= target) return false;
        }
        continue;
      }
    }

    if (val instanceof RegExp) {
      if (!val.test(String(docVal ?? ''))) return false;
      continue;
    }

    if (val === null) {
      if (docVal !== null && docVal !== undefined) return false;
      continue;
    }

    if (String(docVal ?? '').toLowerCase() !== String(val ?? '').toLowerCase()) {
      return false;
    }
  }

  return true;
}

let memoryData = null;

function getInitialData() {
  const admins = [];
  const employees = [];

  if (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
    const salt = bcrypt.genSaltSync(10);
    const id = newId();
    admins.push({
      _id: id,
      id,
      name: process.env.SEED_ADMIN_NAME || 'Administrator',
      firstName: process.env.SEED_ADMIN_FIRST_NAME || 'System',
      lastName: process.env.SEED_ADMIN_LAST_NAME || 'Admin',
      email: process.env.SEED_ADMIN_EMAIL.trim().toLowerCase(),
      designation: 'Administrator',
      password: bcrypt.hashSync(process.env.SEED_ADMIN_PASSWORD, salt),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }

  if (process.env.SEED_EMPLOYEE_ID && process.env.SEED_EMPLOYEE_EMAIL && process.env.SEED_EMPLOYEE_PASSWORD) {
    const salt = bcrypt.genSaltSync(10);
    const id = newId();
    employees.push({
      _id: id,
      id,
      employeeId: process.env.SEED_EMPLOYEE_ID.trim().toUpperCase(),
      email: process.env.SEED_EMPLOYEE_EMAIL.trim().toLowerCase(),
      firstName: process.env.SEED_EMPLOYEE_FIRST_NAME || 'Employee',
      lastName: process.env.SEED_EMPLOYEE_LAST_NAME || '',
      phone: '',
      idNumber: '',
      designation: '',
      currentAddress: '',
      role: 'employee',
      status: 'Active',
      profileUpdated: false,
      password: bcrypt.hashSync(process.env.SEED_EMPLOYEE_PASSWORD, salt),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }

  const nowIso = new Date().toISOString();

  return {
    admins,
    employees,
    timesheets: [],
    holidays: [],
    jobpostings: [],
    jobapplications: [],
    messages: [],
    monthlyworkinghours: [],
    platformsettings: [
      {
        _id: 'default',
        id: 'default',
        saveReportsToDatabase: true,
        sendReportsViaEmail: true,
        timesheetEmailFrom: process.env.TIMESHEET_EMAIL_FROM || 'timesheets@solvency.us',
        timesheetEmailTo: process.env.TIMESHEET_EMAIL_TO || 'timesheets@solvency.us',
        timesheetEmailCc: process.env.TIMESHEET_EMAIL_CC || '',
        createdAt: nowIso,
        updatedAt: nowIso
      }
    ]
  };
}

function loadDb() {
  if (memoryData) return memoryData;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      memoryData = JSON.parse(raw);
      return memoryData;
    } catch (e) {
      console.warn('Could not parse db.json, re-initializing:', e.message);
    }
  }

  memoryData = getInitialData();
  saveDbSync();
  return memoryData;
}

let saveTimer = null;
function saveDb() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveDbSync();
  }, 100);
}

function saveDbSync() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(memoryData, null, 2), 'utf8');
}

function wrapDoc(rawDoc, collectionName) {
  if (!rawDoc) return null;
  const doc = { ...rawDoc };
  if (!doc._id) doc._id = doc.id || newId();
  if (!doc.id) doc.id = doc._id;

  Object.defineProperty(doc, 'toObject', {
    enumerable: false,
    value: function () {
      return clone(rawDoc);
    }
  });

  Object.defineProperty(doc, 'comparePassword', {
    enumerable: false,
    value: async function (candidate) {
      const cand = String(candidate || '');
      if (!cand || !this.password) return false;
      try {
        return await bcrypt.compare(cand, this.password);
      } catch {
        return false;
      }
    }
  });

  Object.defineProperty(doc, 'save', {
    enumerable: false,
    value: async function () {
      const db = loadDb();
      const list = db[collectionName];
      if ((collectionName === 'admins' || collectionName === 'employees') && this.password && !String(this.password).startsWith('$2')) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(String(this.password), salt);
      }
      const idx = list.findIndex(item => (item._id === doc._id || item.id === doc.id));
      this.updatedAt = new Date().toISOString();
      const plain = {};
      for (const k of Object.keys(this)) {
        if (typeof this[k] !== 'function') plain[k] = this[k];
      }
      if (idx >= 0) {
        list[idx] = plain;
      } else {
        list.push(plain);
      }
      saveDb();
      return this;
    }
  });

  return doc;
}

class LocalQuery {
  constructor(collectionName, query) {
    this.collectionName = collectionName;
    this.query = query || {};
    this._sort = null;
    this._populateFields = [];
    this._selectFields = null;
    this._limit = null;
  }

  sort(sortObj) {
    this._sort = sortObj;
    return this;
  }

  select(selectStr) {
    this._selectFields = selectStr;
    return this;
  }

  populate(field, fields) {
    this._populateFields.push({ field, fields });
    return this;
  }

  limit(n) {
    this._limit = n;
    return this;
  }

  async exec() {
    const db = loadDb();
    const list = db[this.collectionName] || [];
    let matched = list.filter(item => matchDoc(item, this.query));

    if (this._sort) {
      const [field, dir] = Object.entries(this._sort)[0] || [];
      if (field) {
        matched.sort((a, b) => {
          let va = a[field];
          let vb = b[field];
          if (va instanceof Date || !isNaN(Date.parse(va))) {
            va = new Date(va).getTime();
            vb = new Date(vb).getTime();
          }
          if (va < vb) return dir === -1 ? 1 : -1;
          if (va > vb) return dir === -1 ? -1 : 1;
          return 0;
        });
      }
    }

    if (this._limit) {
      matched = matched.slice(0, this._limit);
    }

    if (this._populateFields.length > 0) {
      matched = matched.map(doc => {
        const cloned = clone(doc);
        for (const pop of this._populateFields) {
          if (pop.field === 'jobId') {
            const job = (db.jobpostings || []).find(j => j._id === cloned.jobId || j.id === cloned.jobId);
            cloned.jobId = job ? clone(job) : null;
          } else if (pop.field === 'employeeId') {
            const emp = (db.employees || []).find(e => e.employeeId === cloned.employeeId || e._id === cloned.employeeId);
            cloned.employeeId = emp ? clone(emp) : { employeeId: cloned.employeeId, firstName: 'Employee', lastName: '' };
          }
        }
        return cloned;
      });
    }

    return matched.map(item => wrapDoc(item, this.collectionName));
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }
}

class SingleDocQuery {
  constructor(collectionName, getter) {
    this.collectionName = collectionName;
    this.getter = getter;
    this._selectFields = null;
  }

  select(s) {
    this._selectFields = s;
    return this;
  }

  populate() {
    return this;
  }

  async exec() {
    const doc = await this.getter();
    if (!doc) return null;
    return doc;
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }
}

function createModel(name, collectionKey) {
  return {
    name,
    collectionKey,

    find(query) {
      return new LocalQuery(collectionKey, query);
    },

    findOne(query) {
      return new SingleDocQuery(collectionKey, async () => {
        const db = loadDb();
        const list = db[collectionKey] || [];
        const item = list.find(it => matchDoc(it, query));
        return wrapDoc(item, collectionKey);
      });
    },

    findById(id) {
      return new SingleDocQuery(collectionKey, async () => {
        const db = loadDb();
        const list = db[collectionKey] || [];
        const item = list.find(it => (it._id === id || it.id === id || String(it._id) === String(id)));
        return wrapDoc(item, collectionKey);
      });
    },

    async findByIdAndUpdate(id, update, options = {}) {
      const db = loadDb();
      const list = db[collectionKey] || [];
      const idx = list.findIndex(it => (it._id === id || it.id === id || String(it._id) === String(id)));
      if (idx === -1) return null;

      const current = list[idx];
      const updated = { ...current, ...update, updatedAt: new Date().toISOString() };
      list[idx] = updated;
      saveDb();
      return wrapDoc(options.new ? updated : current, collectionKey);
    },

    async findByIdAndDelete(id) {
      const db = loadDb();
      const list = db[collectionKey] || [];
      const idx = list.findIndex(it => (it._id === id || it.id === id || String(it._id) === String(id)));
      if (idx === -1) return null;
      const removed = list.splice(idx, 1)[0];
      saveDb();
      return wrapDoc(removed, collectionKey);
    },

    async deleteMany(query = {}) {
      const db = loadDb();
      const list = db[collectionKey] || [];
      const before = list.length;
      db[collectionKey] = list.filter(it => !matchDoc(it, query));
      const deletedCount = before - db[collectionKey].length;
      if (deletedCount > 0) saveDb();
      return { deletedCount };
    },

    async create(data) {
      const db = loadDb();
      const list = db[collectionKey] || [];
      const _id = data.id || data._id || newId();
      let password = data.password;
      if (password && !password.startsWith('$2')) {
        const salt = bcrypt.genSaltSync(10);
        password = bcrypt.hashSync(password, salt);
      }

      const newDoc = {
        _id,
        id: _id,
        ...data,
        password,
        createdAt: data.createdAt || new Date().toISOString(),
        updatedAt: data.updatedAt || new Date().toISOString()
      };
      list.push(newDoc);
      saveDbSync();
      return wrapDoc(newDoc, collectionKey);
    },

    async countDocuments(query = {}) {
      const db = loadDb();
      const list = db[collectionKey] || [];
      return list.filter(it => matchDoc(it, query)).length;
    },

    async aggregate(pipeline = []) {
      const db = loadDb();
      let list = clone(db[collectionKey] || []);
      for (const stage of pipeline) {
        if (stage.$match) {
          list = list.filter(item => matchDoc(item, stage.$match));
        }
        if (stage.$group) {
          const totalKey = stage.$group.total?.$sum;
          if (totalKey && totalKey.startsWith('$')) {
            const field = totalKey.slice(1);
            const sum = list.reduce((acc, it) => acc + (Number(it[field]) || 0), 0);
            return [{ _id: null, total: sum }];
          }
        }
      }
      return list;
    }
  };
}

const models = {
  Admin: createModel('Admin', 'admins'),
  Employee: createModel('Employee', 'employees'),
  TimesheetEntry: createModel('TimesheetEntry', 'timesheets'),
  Holiday: createModel('Holiday', 'holidays'),
  JobPosting: createModel('JobPosting', 'jobpostings'),
  JobApplication: createModel('JobApplication', 'jobapplications'),
  Message: createModel('Message', 'messages'),
  MonthlyWorkingHours: createModel('MonthlyWorkingHours', 'monthlyworkinghours'),
  PlatformSettings: createModel('PlatformSettings', 'platformsettings')
};

module.exports = {
  init: () => {
    loadDb();
    console.log('✓ Local JSON database initialized at server/data/db.json');
  },
  getModel: (modelName) => {
    if (!models[modelName]) {
      models[modelName] = createModel(modelName, modelName.toLowerCase() + 's');
    }
    return models[modelName];
  },
  models
};
