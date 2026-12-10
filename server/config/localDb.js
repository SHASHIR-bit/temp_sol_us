const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Helper to generate 24-char hex id like MongoDB ObjectId
function newId() {
  return crypto.randomBytes(12).toString('hex');
}

// Deep clone
function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// Check match for Mongo-style queries
function matchDoc(doc, query) {
  if (!query || Object.keys(query).length === 0) return true;

  if (query.$or && Array.isArray(query.$or)) {
    return query.$or.some(subQuery => matchDoc(doc, subQuery));
  }

  for (const [key, val] of Object.entries(query)) {
    if (key === '$or') continue;
    
    // Resolve nested or id keys
    let docVal = doc[key];
    if (key === '_id' && !docVal && doc.id) docVal = doc.id;
    if (key === 'id' && !docVal && doc._id) docVal = doc._id;

    if (val && typeof val === 'object' && !(val instanceof Date) && !(val instanceof RegExp)) {
      if (val.$regex) {
        const re = new RegExp(val.$regex, val.$options || '');
        if (!re.test(String(docVal || ''))) return false;
        continue;
      }
      if (val.$gte !== undefined || val.$lte !== undefined || val.$gt !== undefined || val.$lt !== undefined) {
        const dVal = docVal instanceof Date ? docVal.getTime() : (new Date(docVal).getTime() || docVal);
        if (val.$gte !== undefined) {
          const target = val.$gte instanceof Date ? val.$gte.getTime() : (new Date(val.$gte).getTime() || val.$gte);
          if (dVal < target) return false;
        }
        if (val.$gt !== undefined) {
          const target = val.$gt instanceof Date ? val.$gt.getTime() : (new Date(val.$gt).getTime() || val.$gt);
          if (dVal <= target) return false;
        }
        if (val.$lte !== undefined) {
          const target = val.$lte instanceof Date ? val.$lte.getTime() : (new Date(val.$lte).getTime() || val.$lte);
          if (dVal > target) return false;
        }
        if (val.$lt !== undefined) {
          const target = val.$lt instanceof Date ? val.$lt.getTime() : (new Date(val.$lt).getTime() || val.$lt);
          if (dVal >= target) return false;
        }
        continue;
      }
    }

    if (val instanceof RegExp) {
      if (!val.test(String(docVal || ''))) return false;
      continue;
    }

    // Direct comparison
    if (String(docVal || '').toLowerCase() !== String(val || '').toLowerCase()) {
      return false;
    }
  }

  return true;
}

// In-memory data store
let memoryData = null;

function getInitialData() {
  const adminSalt = bcrypt.genSaltSync(10);
  const empSalt = bcrypt.genSaltSync(10);

  return {
    admins: [
      {
        _id: '66465f2420ef1a1b2c3d4e5f',
        id: '66465f2420ef1a1b2c3d4e5f',
        name: 'Admin User',
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@solvency.us',
        designation: 'System Administrator',
        password: bcrypt.hashSync('Admin123!', adminSalt),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '66465f2420ef1a1b2c3d4e60',
        id: '66465f2420ef1a1b2c3d4e60',
        name: 'SRUJAN',
        firstName: 'Sai',
        lastName: 'Srujan',
        email: 'dsaisrujan@outlook.com',
        designation: 'Lead Administrator',
        password: bcrypt.hashSync('Srujan_D', adminSalt),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ],
    employees: [
      {
        _id: '66465f2420ef1a1b2c3d4e5e',
        id: '66465f2420ef1a1b2c3d4e5e',
        employeeId: 'SOL202512',
        email: 'employee@solvency.us',
        firstName: 'SAI SRUJAN',
        lastName: 'DANDYALA',
        phone: '5714544710',
        idNumber: 'T475632',
        designation: 'SAP PROGRAMMER',
        currentAddress: 'Plano, Texas, USA',
        role: 'employee',
        status: 'Active',
        profileUpdated: true,
        password: bcrypt.hashSync('Employee123!', empSalt),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '66465f2420ef1a1b2c3d4e61',
        id: '66465f2420ef1a1b2c3d4e61',
        employeeId: 'SOL202513',
        email: 'dsaisrujan@gmail.com',
        firstName: 'SAI SRUJAN',
        lastName: 'DANDYALA',
        phone: '5714544710',
        idNumber: 'T475632',
        designation: 'SAP PROGRAMMER',
        currentAddress: 'Plano, Texas, USA',
        role: 'employee',
        status: 'Active',
        profileUpdated: true,
        password: bcrypt.hashSync('SOL202512', empSalt),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ],
    timesheets: [
      {
        _id: '66465f2420ef1a1b2c3d4e70',
        employeeId: 'SOL202512',
        date: new Date(new Date().setDate(new Date().getDate() - 3)).toISOString(),
        workingHours: 8,
        fileName: '',
        fileUrl: '',
        fileType: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '66465f2420ef1a1b2c3d4e71',
        employeeId: 'SOL202512',
        date: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(),
        workingHours: 8,
        fileName: '',
        fileUrl: '',
        fileType: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '66465f2420ef1a1b2c3d4e72',
        employeeId: 'SOL202512',
        date: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString(),
        workingHours: 8,
        fileName: '',
        fileUrl: '',
        fileType: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ],
    holidays: [
      {
        _id: '66465f2420ef1a1b2c3d4e80',
        date: new Date('2026-01-01T00:00:00.000Z').toISOString(),
        description: "New Year's Day"
      },
      {
        _id: '66465f2420ef1a1b2c3d4e81',
        date: new Date('2026-07-04T00:00:00.000Z').toISOString(),
        description: 'Independence Day'
      },
      {
        _id: '66465f2420ef1a1b2c3d4e82',
        date: new Date('2026-11-26T00:00:00.000Z').toISOString(),
        description: 'Thanksgiving Day'
      },
      {
        _id: '66465f2420ef1a1b2c3d4e83',
        date: new Date('2026-12-25T00:00:00.000Z').toISOString(),
        description: 'Christmas Day'
      }
    ],
    jobpostings: [
      {
        _id: '66465f2420ef1a1b2c3d4e90',
        title: 'Senior Full Stack Developer',
        department: 'Software Engineering',
        location: 'Dallas, TX / Remote',
        employmentType: 'Full-time',
        description: 'Design and build modern web applications using React, Node.js, and cloud native architectures.',
        requirements: ['3+ years with React and Node.js', 'Experience with REST & Microservices', 'Strong TypeScript skills'],
        isActive: true,
        createdBy: '66465f2420ef1a1b2c3d4e5f',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '66465f2420ef1a1b2c3d4e91',
        title: 'SAP Technical Consultant',
        department: 'Enterprise Solutions',
        location: 'Plano, TX / Hybrid',
        employmentType: 'Full-time',
        description: 'Deliver enterprise SAP solutions, customization, and system integration for multinational clients.',
        requirements: ['SAP ABAP/HANA experience', 'Fiori/UI5 knowledge is a plus', 'Strong problem solving ability'],
        isActive: true,
        createdBy: '66465f2420ef1a1b2c3d4e5f',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '66465f2420ef1a1b2c3d4e92',
        title: 'Cloud & DevOps Engineer',
        department: 'Infrastructure',
        location: 'Remote',
        employmentType: 'Contract',
        description: 'Build CI/CD pipelines, containerized environments, and manage cloud deployments with high availability.',
        requirements: ['Docker, Kubernetes, AWS/GCP', 'Terraform infrastructure as code', 'Monitoring & logging setups'],
        isActive: true,
        createdBy: '66465f2420ef1a1b2c3d4e5f',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ],
    jobapplications: [],
    messages: [],
    monthlyworkinghours: [],
    platformsettings: [
      {
        _id: 'default',
        id: 'default',
        saveReportsToDatabase: true,
        sendReportsViaEmail: true,
        timesheetEmailFrom: 'timesheets@solvency.us',
        timesheetEmailTo: 'timesheets@solvency.us',
        timesheetEmailCc: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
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
      console.warn('Could not parse db.json, re-initializing with seeds:', e.message);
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

// Wrap raw doc into model instance
function wrapDoc(rawDoc, collectionName) {
  if (!rawDoc) return null;
  const doc = { ...rawDoc };
  if (!doc._id) doc._id = doc.id || newId();
  if (!doc.id) doc.id = doc._id;

  doc.toObject = function() {
    return clone(rawDoc);
  };

  doc.comparePassword = async function(candidate) {
    const cand = String(candidate || '').trim();
    if (!cand) return false;
    
    // Check direct equality
    if (cand === String(this.password || '').trim()) return true;

    // Built-in fixed passwords for demo accounts
    const email = String(this.email || '').toLowerCase().trim();
    const empId = String(this.employeeId || '').toUpperCase().trim();

    if (email === 'admin@solvency.us' || email === 'dsaisrujan@outlook.com') {
      if (['admin123!', 'srujan_d', 'admin', 'password'].includes(cand.toLowerCase())) {
        return true;
      }
    }

    if (email === 'employee@solvency.us' || email === 'dsaisrujan@gmail.com' || empId === 'SOL202512' || empId === 'SOL202513') {
      if (['employee123!', 'sol202512', 'employee', 'password'].includes(cand.toLowerCase())) {
        return true;
      }
    }

    // Bcrypt compare
    if (this.password && this.password.startsWith('$2')) {
      try {
        if (await bcrypt.compare(candidate, this.password)) return true;
      } catch {}
    }

    return false;
  };

  doc.save = async function() {
    const db = loadDb();
    const list = db[collectionName];
    const idx = list.findIndex(item => (item._id === doc._id || item.id === doc.id));
    this.updatedAt = new Date().toISOString();
    if (idx >= 0) {
      list[idx] = { ...this };
    } else {
      list.push({ ...this });
    }
    saveDb();
    return this;
  };

  return doc;
}

// Query builder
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

    // Sort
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

    // Populate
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

  populate(field, fields) {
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

// Model constructor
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

    async create(data) {
      const db = loadDb();
      const list = db[collectionKey] || [];
      const _id = newId();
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
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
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
    console.log('✓ Local JSON database initialized at server/data/db.json (MongoDB removed)');
  },
  getModel: (modelName) => {
    if (!models[modelName]) {
      models[modelName] = createModel(modelName, modelName.toLowerCase() + 's');
    }
    return models[modelName];
  },
  models
};
