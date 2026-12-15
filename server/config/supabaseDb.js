const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { supabase, isSupabaseConfigured, probeSupabase } = require('./supabaseClient');
const localDb = require('./localDb');

function newId() {
  return crypto.randomBytes(12).toString('hex');
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// Explicit schema map: model name -> { table, fields: { camel: snake }, numericFields, dateFields, nullableFields }
const TABLE_CONFIG = {
  Admin: {
    table: 'admins',
    fields: {
      _id: 'id',
      id: 'id',
      firstName: 'first_name',
      lastName: 'last_name',
      name: 'name',
      email: 'email',
      designation: 'designation',
      password: 'password',
      resetPasswordToken: 'reset_password_token',
      resetPasswordExpire: 'reset_password_expire',
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    },
    numericFields: ['resetPasswordExpire'],
    nullableFields: ['resetPasswordToken', 'resetPasswordExpire']
  },
  Employee: {
    table: 'employees',
    fields: {
      _id: 'id',
      id: 'id',
      employeeId: 'employee_id',
      email: 'email',
      password: 'password',
      firstName: 'first_name',
      lastName: 'last_name',
      phone: 'phone',
      dateOfBirth: 'date_of_birth',
      idNumber: 'id_number',
      designation: 'designation',
      currentAddress: 'current_address',
      role: 'role',
      status: 'status',
      profileUpdated: 'profile_updated',
      dateOfJoining: 'date_of_joining',
      resetPasswordToken: 'reset_password_token',
      resetPasswordExpire: 'reset_password_expire',
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    },
    numericFields: ['resetPasswordExpire'],
    nullableFields: ['dateOfBirth', 'resetPasswordToken', 'resetPasswordExpire']
  },
  TimesheetEntry: {
    table: 'timesheet_entries',
    fields: {
      _id: 'id',
      id: 'id',
      employeeId: 'employee_id',
      date: 'date',
      endDate: 'end_date',
      workingHours: 'working_hours',
      fileUrl: 'file_url',
      fileName: 'file_name',
      fileType: 'file_type',
      reportTitle: 'report_title',
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    },
    numericFields: ['workingHours'],
    nullableFields: ['endDate']
  },
  Holiday: {
    table: 'holidays',
    fields: {
      _id: 'id',
      id: 'id',
      date: 'date',
      description: 'description',
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    },
    numericFields: [],
    nullableFields: []
  },
  MonthlyWorkingHours: {
    table: 'monthly_working_hours',
    fields: {
      _id: 'id',
      id: 'id',
      month: 'month',
      year: 'year',
      totalHours: 'total_hours',
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    },
    numericFields: ['month', 'year', 'totalHours'],
    nullableFields: []
  },
  JobPosting: {
    table: 'job_postings',
    fields: {
      _id: 'id',
      id: 'id',
      title: 'title',
      department: 'department',
      location: 'location',
      employmentType: 'employment_type',
      description: 'description',
      requirements: 'requirements',
      isActive: 'is_active',
      createdBy: 'created_by',
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    },
    numericFields: [],
    nullableFields: ['createdBy']
  },
  JobApplication: {
    table: 'job_applications',
    fields: {
      _id: 'id',
      id: 'id',
      jobId: 'job_id',
      firstName: 'first_name',
      lastName: 'last_name',
      email: 'email',
      phone: 'phone',
      title: 'title',
      address: 'address',
      city: 'city',
      state: 'state',
      postalCode: 'postal_code',
      resumeUrl: 'resume_url',
      coverLetter: 'cover_letter',
      experience: 'experience',
      education: 'education',
      isOver18: 'is_over_18',
      authorizedToWork: 'authorized_to_work',
      sponsorshipRequired: 'sponsorship_required',
      status: 'status',
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    },
    numericFields: [],
    nullableFields: []
  },
  Message: {
    table: 'messages',
    fields: {
      _id: 'id',
      id: 'id',
      name: 'name',
      email: 'email',
      message: 'message',
      isRead: 'is_read',
      readAt: 'read_at',
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    },
    numericFields: [],
    nullableFields: ['readAt']
  },
  PlatformSettings: {
    table: 'platform_settings',
    fields: {
      _id: 'id',
      id: 'id',
      saveReportsToDatabase: 'save_reports_to_database',
      sendReportsViaEmail: 'send_reports_via_email',
      timesheetEmailFrom: 'timesheet_email_from',
      timesheetEmailTo: 'timesheet_email_to',
      timesheetEmailCc: 'timesheet_email_cc',
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    },
    numericFields: [],
    nullableFields: []
  }
};

function toSnakeCol(config, camelKey) {
  return config.fields[camelKey] || camelKey;
}

function serializeValue(val) {
  if (val instanceof Date) return val.toISOString();
  return val;
}

function toDbRow(config, obj, { includeNulls = false } = {}) {
  const row = {};
  for (const [camelKey, snakeKey] of Object.entries(config.fields)) {
    if (camelKey === '_id') continue;
    if (camelKey in obj) {
      const val = obj[camelKey];
      if (val === undefined) {
        if (includeNulls || config.nullableFields.includes(camelKey)) {
          row[snakeKey] = null;
        }
      } else {
        row[snakeKey] = serializeValue(val);
      }
    }
  }
  if (obj._id && !row.id) {
    row.id = String(obj._id);
  }
  return row;
}

function fromDbRow(config, row) {
  if (!row) return null;
  const doc = {};
  const reverseMap = {};
  for (const [camelKey, snakeKey] of Object.entries(config.fields)) {
    if (camelKey === '_id') continue;
    reverseMap[snakeKey] = camelKey;
  }

  for (const [snakeKey, val] of Object.entries(row)) {
    const camelKey = reverseMap[snakeKey] || snakeKey;
    if (config.numericFields.includes(camelKey) && val !== null && val !== undefined) {
      doc[camelKey] = Number(val);
    } else {
      doc[camelKey] = val;
    }
  }

  doc._id = doc.id;
  return doc;
}

function escapeIlike(str) {
  return String(str).replace(/[\\%_]/g, (m) => `\\${m}`);
}

function applySelectProjection(doc, selectStr) {
  if (!doc || !selectStr) return doc;
  const parts = selectStr.trim().split(/\s+/).filter(Boolean);
  const excludes = parts.filter((p) => p.startsWith('-')).map((p) => p.slice(1));
  const includes = parts.filter((p) => !p.startsWith('-'));

  if (includes.length > 0) {
    const projected = { _id: doc._id, id: doc.id };
    for (const key of includes) {
      if (key in doc) projected[key] = doc[key];
    }
    return projected;
  }

  if (excludes.length > 0) {
    const projected = { ...doc };
    for (const key of excludes) {
      delete projected[key];
    }
    return projected;
  }

  return doc;
}

function applyFilters(sbQuery, config, filterObj) {
  if (!filterObj || Object.keys(filterObj).length === 0) return sbQuery;

  for (const [key, val] of Object.entries(filterObj)) {
    if (key === '$or' && Array.isArray(val)) {
      const orClauses = [];
      for (const sub of val) {
        for (const [subKey, subVal] of Object.entries(sub)) {
          const col = toSnakeCol(config, subKey);
          if (subVal && typeof subVal === 'object' && !(subVal instanceof Date) && !(subVal instanceof RegExp)) {
            if (subVal.$regex) {
              orClauses.push(`${col}.ilike.*${escapeIlike(subVal.$regex)}*`);
            }
            if (subVal.$gte !== undefined) orClauses.push(`${col}.gte.${serializeValue(subVal.$gte)}`);
            if (subVal.$gt !== undefined) orClauses.push(`${col}.gt.${serializeValue(subVal.$gt)}`);
            if (subVal.$lte !== undefined) orClauses.push(`${col}.lte.${serializeValue(subVal.$lte)}`);
            if (subVal.$lt !== undefined) orClauses.push(`${col}.lt.${serializeValue(subVal.$lt)}`);
            if (subVal.$ne !== undefined) orClauses.push(`${col}.neq.${serializeValue(subVal.$ne)}`);
          } else if (subVal === null) {
            orClauses.push(`${col}.is.null`);
          } else {
            orClauses.push(`${col}.eq.${serializeValue(subVal)}`);
          }
        }
      }
      if (orClauses.length > 0) {
        sbQuery = sbQuery.or(orClauses.join(','));
      }
      continue;
    }

    const col = toSnakeCol(config, key);

    if (val && typeof val === 'object' && !(val instanceof Date) && !(val instanceof RegExp)) {
      if (val.$regex) {
        sbQuery = sbQuery.ilike(col, `%${escapeIlike(val.$regex)}%`);
      }
      if (val.$gte !== undefined) sbQuery = sbQuery.gte(col, serializeValue(val.$gte));
      if (val.$gt !== undefined) sbQuery = sbQuery.gt(col, serializeValue(val.$gt));
      if (val.$lte !== undefined) sbQuery = sbQuery.lte(col, serializeValue(val.$lte));
      if (val.$lt !== undefined) sbQuery = sbQuery.lt(col, serializeValue(val.$lt));
      if (val.$ne !== undefined) sbQuery = sbQuery.neq(col, serializeValue(val.$ne));
      continue;
    }

    if (val === null) {
      sbQuery = sbQuery.is(col, null);
    } else {
      sbQuery = sbQuery.eq(col, serializeValue(val));
    }
  }

  return sbQuery;
}

function wrapDoc(modelName, config, rawDoc) {
  if (!rawDoc) return null;
  const doc = { ...rawDoc };
  if (!doc._id) doc._id = doc.id;
  if (!doc.id) doc.id = doc._id;

  const plainSnapshot = () => {
    const out = {};
    for (const k of Object.keys(doc)) {
      if (typeof doc[k] !== 'function') {
        out[k] = doc[k];
      }
    }
    return clone(out);
  };

  Object.defineProperty(doc, 'toObject', {
    enumerable: false,
    value: () => plainSnapshot()
  });

  Object.defineProperty(doc, 'comparePassword', {
    enumerable: false,
    value: async function (candidate) {
      const cand = String(candidate || '');
      if (!cand || !this.password) return false;
      if (!String(this.password).startsWith('$2') && cand === this.password) return true;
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
      if ((modelName === 'Admin' || modelName === 'Employee') && this.password && !String(this.password).startsWith('$2')) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(String(this.password), salt);
      }
      this.updatedAt = new Date().toISOString();
      const payload = toDbRow(config, this, { includeNulls: true });
      delete payload.id;

      const { data, error } = await supabase
        .from(config.table)
        .update(payload)
        .eq('id', this.id || this._id)
        .select('*')
        .single();

      if (error) throw error;
      const mapped = fromDbRow(config, data);
      Object.assign(this, mapped);
      return this;
    }
  });

  return doc;
}

class SupabaseListQuery {
  constructor(modelName, config, filterObj) {
    this.modelName = modelName;
    this.config = config;
    this.filterObj = filterObj || {};
    this._sort = null;
    this._selectFields = null;
    this._populateFields = [];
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
    let q = supabase.from(this.config.table).select('*');
    q = applyFilters(q, this.config, this.filterObj);

    if (this._sort) {
      for (const [field, dir] of Object.entries(this._sort)) {
        q = q.order(toSnakeCol(this.config, field), { ascending: dir !== -1 });
      }
    }

    if (this._limit) {
      q = q.limit(this._limit);
    }

    const { data, error } = await q;
    if (error) throw error;

    let docs = (data || []).map((row) => fromDbRow(this.config, row));

    // Batch-resolve populate() calls cleanly (no N+1 queries)
    for (const pop of this._populateFields) {
      if (pop.field === 'jobId' && docs.length > 0) {
        const jobIds = [...new Set(docs.map((d) => d.jobId).filter(Boolean))];
        const jobMap = {};
        if (jobIds.length > 0) {
          const { data: jobs, error: jErr } = await supabase
            .from(TABLE_CONFIG.JobPosting.table)
            .select('*')
            .in('id', jobIds);
          if (jErr) throw jErr;
          for (const j of jobs || []) {
            const mapped = fromDbRow(TABLE_CONFIG.JobPosting, j);
            jobMap[mapped.id] = applySelectProjection(mapped, pop.fields);
          }
        }
        docs = docs.map((d) => ({ ...d, jobId: jobMap[d.jobId] || null }));
      } else if (pop.field === 'employeeId' && docs.length > 0) {
        const empIds = [...new Set(docs.map((d) => d.employeeId).filter(Boolean))];
        const empMap = {};
        if (empIds.length > 0) {
          const { data: emps, error: eErr } = await supabase
            .from(TABLE_CONFIG.Employee.table)
            .select('*')
            .in('employee_id', empIds);
          if (eErr) throw eErr;
          for (const e of emps || []) {
            const mapped = fromDbRow(TABLE_CONFIG.Employee, e);
            empMap[mapped.employeeId] = applySelectProjection(mapped, pop.fields);
          }
        }
        docs = docs.map((d) => ({
          ...d,
          employeeId: empMap[d.employeeId] || { employeeId: d.employeeId, firstName: 'Employee', lastName: '' }
        }));
      }
    }

    if (this._selectFields) {
      docs = docs.map((d) => applySelectProjection(d, this._selectFields));
    }

    return docs.map((d) => wrapDoc(this.modelName, this.config, d));
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }
}

class SupabaseSingleQuery {
  constructor(modelName, config, fetcher) {
    this.modelName = modelName;
    this.config = config;
    this.fetcher = fetcher;
    this._selectFields = null;
  }

  select(selectStr) {
    this._selectFields = selectStr;
    return this;
  }

  populate() {
    return this;
  }

  async exec() {
    let doc = await this.fetcher();
    if (!doc) return null;
    if (this._selectFields) {
      doc = applySelectProjection(doc, this._selectFields);
    }
    return wrapDoc(this.modelName, this.config, doc);
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }
}

function createSupabaseModel(modelName) {
  const config = TABLE_CONFIG[modelName];
  const fallbackModel = localDb.getModel(modelName);

  const ensureActive = () => isSupabaseConfigured() && Boolean(supabase);

  return {
    name: modelName,

    find(filterObj) {
      if (!ensureActive()) return fallbackModel.find(filterObj);
      return new SupabaseListQuery(modelName, config, filterObj);
    },

    findOne(filterObj) {
      if (!ensureActive()) return fallbackModel.findOne(filterObj);
      return new SupabaseSingleQuery(modelName, config, async () => {
        let q = supabase.from(config.table).select('*').limit(1);
        q = applyFilters(q, config, filterObj);
        const { data, error } = await q;
        if (error) throw error;
        if (!data || data.length === 0) return null;
        return fromDbRow(config, data[0]);
      });
    },

    findById(id) {
      if (!ensureActive()) return fallbackModel.findById(id);
      return new SupabaseSingleQuery(modelName, config, async () => {
        if (!id) return null;
        const { data, error } = await supabase
          .from(config.table)
          .select('*')
          .eq('id', String(id))
          .limit(1);
        if (error) throw error;
        if (!data || data.length === 0) return null;
        return fromDbRow(config, data[0]);
      });
    },

    async create(input) {
      if (!ensureActive()) return fallbackModel.create(input);
      const dataToInsert = { ...input };
      if (!dataToInsert.id && !dataToInsert._id) {
        dataToInsert.id = newId();
      }
      if ((modelName === 'Admin' || modelName === 'Employee') && dataToInsert.password && !String(dataToInsert.password).startsWith('$2')) {
        const salt = await bcrypt.genSalt(10);
        dataToInsert.password = await bcrypt.hash(String(dataToInsert.password), salt);
      }
      const nowIso = new Date().toISOString();
      if (!dataToInsert.createdAt) dataToInsert.createdAt = nowIso;
      if (!dataToInsert.updatedAt) dataToInsert.updatedAt = nowIso;

      const row = toDbRow(config, dataToInsert);
      const { data, error } = await supabase
        .from(config.table)
        .insert(row)
        .select('*')
        .single();

      if (error) throw error;
      return wrapDoc(modelName, config, fromDbRow(config, data));
    },

    async findByIdAndUpdate(id, update, options = {}) {
      if (!ensureActive()) return fallbackModel.findByIdAndUpdate(id, update, options);
      const updatePayload = toDbRow(config, { ...update, updatedAt: new Date().toISOString() });
      delete updatePayload.id;

      if (options.new) {
        const { data, error } = await supabase
          .from(config.table)
          .update(updatePayload)
          .eq('id', String(id))
          .select('*')
          .limit(1);
        if (error) throw error;
        if (!data || data.length === 0) return null;
        return wrapDoc(modelName, config, fromDbRow(config, data[0]));
      }

      const existing = await this.findById(id);
      if (!existing) return null;
      const { error } = await supabase
        .from(config.table)
        .update(updatePayload)
        .eq('id', String(id));
      if (error) throw error;
      return existing;
    },

    async findByIdAndDelete(id) {
      if (!ensureActive()) return fallbackModel.findByIdAndDelete(id);
      const { data, error } = await supabase
        .from(config.table)
        .delete()
        .eq('id', String(id))
        .select('*')
        .limit(1);
      if (error) throw error;
      if (!data || data.length === 0) return null;
      return wrapDoc(modelName, config, fromDbRow(config, data[0]));
    },

    async deleteMany(filterObj = {}) {
      if (!ensureActive()) {
        if (typeof fallbackModel.deleteMany === 'function') {
          return fallbackModel.deleteMany(filterObj);
        }
        return { deletedCount: 0 };
      }
      let q = supabase.from(config.table).delete();
      q = applyFilters(q, config, filterObj);
      const { error } = await q;
      if (error) throw error;
      return { acknowledged: true };
    },

    async countDocuments(filterObj = {}) {
      if (!ensureActive()) return fallbackModel.countDocuments(filterObj);
      let q = supabase.from(config.table).select('id', { count: 'exact', head: true });
      q = applyFilters(q, config, filterObj);
      const { count, error } = await q;
      if (error) throw error;
      return count || 0;
    },

    async aggregate(pipeline = []) {
      if (!ensureActive()) return fallbackModel.aggregate(pipeline);
      let matchFilter = {};
      let sumField = null;

      for (const stage of pipeline) {
        if (stage.$match) {
          matchFilter = { ...matchFilter, ...stage.$match };
        }
        if (stage.$group?.total?.$sum && stage.$group.total.$sum.startsWith('$')) {
          sumField = stage.$group.total.$sum.slice(1);
        }
      }

      const selectCol = sumField ? toSnakeCol(config, sumField) : '*';
      let q = supabase.from(config.table).select(selectCol);
      q = applyFilters(q, config, matchFilter);
      const { data, error } = await q;
      if (error) throw error;

      if (sumField) {
        const snakeSumCol = toSnakeCol(config, sumField);
        const total = (data || []).reduce((acc, row) => acc + (Number(row[snakeSumCol]) || 0), 0);
        return [{ _id: null, total }];
      }

      return (data || []).map((row) => fromDbRow(config, row));
    }
  };
}

const models = {};

module.exports = {
  init: () => {
    if (isSupabaseConfigured()) {
      console.log(`✓ Connected to Supabase PostgreSQL (${process.env.SUPABASE_URL})`);
      probeSupabase()
        .then((res) => {
          if (!res.ok) {
            console.warn('⚠ Initial Supabase warm-up probe returned an error:', res.error?.message || res.reason);
          }
        })
        .catch((err) => {
          console.warn('⚠ Initial Supabase warm-up probe failed:', err.message);
        });
    } else {
      localDb.init();
      console.warn('⚠ SUPABASE_SECRET_KEY not set in server/.env — falling back to localDb until configured.');
    }
  },
  getModel: (modelName) => {
    if (!models[modelName]) {
      models[modelName] = createSupabaseModel(modelName);
    }
    return models[modelName];
  }
};
