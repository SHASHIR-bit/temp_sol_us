import { Hono } from 'hono';
import type { AppHonoEnv } from '../types';
import { adminOnly, protect } from '../middleware/auth';
import { mapJobApplication, mapJobPosting } from '../db/mappers';
import { newId } from '../utils/crypto';
import { deleteFileFromR2, resolveR2SignedUrl, uploadFileToR2 } from '../utils/r2Storage';
import { ValidationError, resolvePostingTimestamp } from '../utils/dateUtils';

const careersRoutes = new Hono<AppHonoEnv>();
const MAX_RESUME_BYTES = 50 * 1024 * 1024;

function normalizeRequirements(rawRequirements: unknown): string[] {
  return Array.isArray(rawRequirements)
    ? rawRequirements.map((r) => String(r).trim()).filter(Boolean)
    : String(rawRequirements || '')
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean);
}

// Public endpoints
careersRoutes.get('/public', async (c) => {
  try {
    const res = await c.env.DB.prepare(
      'SELECT * FROM job_postings WHERE is_active = 1 ORDER BY created_at DESC'
    ).all<Record<string, unknown>>();
    return c.json((res.results || []).map(mapJobPosting));
  } catch (err) {
    console.error(JSON.stringify({ message: 'get public jobs error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error fetching jobs' }, 500);
  }
});

careersRoutes.get('/public/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const row = await c.env.DB.prepare(
      'SELECT * FROM job_postings WHERE id = ? AND is_active = 1 LIMIT 1'
    )
      .bind(id)
      .first<Record<string, unknown>>();

    if (!row) {
      return c.json({ message: 'Job posting not found' }, 404);
    }

    return c.json(mapJobPosting(row));
  } catch (err) {
    console.error(JSON.stringify({ message: 'get public job by id error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error fetching job' }, 500);
  }
});

careersRoutes.post('/apply', async (c) => {
  let storedResumeUrl = '';
  try {
    const form = await c.req.parseBody();
    const jobId = String(form.jobId || '').trim();
    const firstName = String(form.firstName || '').trim();
    const lastName = String(form.lastName || '').trim();
    const email = String(form.email || '').trim();
    const phone = String(form.phone || '').trim();
    const resumeFile = form.resume;

    if (!jobId || !firstName || !lastName || !email || !phone) {
      return c.json({ message: 'Job ID, name, email, and phone are required' }, 400);
    }

    if (!resumeFile || typeof resumeFile === 'string') {
      return c.json({ message: 'Resume file is required' }, 400);
    }
    if (resumeFile.size > MAX_RESUME_BYTES) {
      return c.json({ message: 'Resume file exceeds the maximum 50 MB limit.' }, 400);
    }

    const jobRow = await c.env.DB.prepare('SELECT id, is_active FROM job_postings WHERE id = ? LIMIT 1')
      .bind(jobId)
      .first<Record<string, unknown>>();
    if (!jobRow || Number(jobRow.is_active || 0) !== 1) {
      return c.json({ message: 'Job posting is no longer available' }, 400);
    }

    let parsedExperience: unknown[] = [];
    let parsedEducation: unknown[] = [];
    try {
      parsedExperience = form.experienceData ? JSON.parse(String(form.experienceData)) : [];
      parsedEducation = form.educationData ? JSON.parse(String(form.educationData)) : [];
    } catch {
      return c.json({ message: 'Invalid experience or education format' }, 400);
    }

    storedResumeUrl = await uploadFileToR2(c.env.R2_BUCKET, resumeFile, 'applications');

    const id = newId();
    const nowIso = new Date().toISOString();
    const isOver18 = form.isOver18 === 'true' ? 1 : 0;
    const authorizedToWork = form.authorizedToWork === 'true' ? 1 : 0;
    const sponsorshipRequired = form.sponsorshipRequired === 'true' ? 1 : 0;

    await c.env.DB.prepare(
      `INSERT INTO job_applications
       (id, job_id, first_name, last_name, email, phone, title, address, city, state, postal_code,
        resume_url, cover_letter, experience, education, is_over_18, authorized_to_work, sponsorship_required,
        status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?)`
    )
      .bind(
        id,
        jobId,
        firstName,
        lastName,
        email,
        phone,
        String(form.title || ''),
        String(form.address || ''),
        String(form.city || ''),
        String(form.state || ''),
        String(form.postalCode || ''),
        storedResumeUrl,
        String(form.coverLetter || ''),
        JSON.stringify(parsedExperience),
        JSON.stringify(parsedEducation),
        isOver18,
        authorizedToWork,
        sponsorshipRequired,
        nowIso,
        nowIso
      )
      .run();

    const created = await c.env.DB.prepare('SELECT * FROM job_applications WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();

    return c.json(
      {
        message: 'Application submitted successfully',
        application: mapJobApplication(created!)
      },
      201
    );
  } catch (err) {
    if (storedResumeUrl) {
      await deleteFileFromR2(c.env.R2_BUCKET, storedResumeUrl);
    }
    console.error(JSON.stringify({ message: 'submit application error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error submitting application' }, 500);
  }
});

// Admin endpoints
careersRoutes.get('/jobs', protect, adminOnly, async (c) => {
  try {
    const res = await c.env.DB.prepare(
      `SELECT j.*, COUNT(a.id) AS application_count
       FROM job_postings j
       LEFT JOIN job_applications a ON a.job_id = j.id
       GROUP BY j.id
       ORDER BY j.created_at DESC`
    ).all<Record<string, unknown>>();
    return c.json((res.results || []).map(mapJobPosting));
  } catch (err) {
    console.error(JSON.stringify({ message: 'admin get jobs error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error fetching jobs' }, 500);
  }
});

careersRoutes.post('/jobs', protect, adminOnly, async (c) => {
  try {
    const body = await c.req.json<{
      title?: string;
      department?: string;
      location?: string;
      employmentType?: string;
      description?: string;
      requirements?: string[] | string;
      postedDate?: string;
      createdAt?: string;
    }>();

    const title = String(body?.title || '').trim();
    const department = String(body?.department || '').trim();
    const location = String(body?.location || '').trim();
    const description = String(body?.description || '').trim();
    const employmentType = String(body?.employmentType || 'Full-time').trim() || 'Full-time';

    if (!title || !department || !location || !description) {
      return c.json({ message: 'Title, department, location, and description are required' }, 400);
    }

    const normalizedReqs = normalizeRequirements(body?.requirements);
    const manualTimestamp = resolvePostingTimestamp(body?.postedDate ?? body?.createdAt);

    const id = newId();
    const nowIso = new Date().toISOString();
    const createdAtIso = manualTimestamp || nowIso;

    await c.env.DB.prepare(
      `INSERT INTO job_postings
       (id, title, department, location, employment_type, description, requirements, is_active, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
    )
      .bind(
        id,
        title,
        department,
        location,
        employmentType,
        description,
        JSON.stringify(normalizedReqs),
        c.get('user').id,
        createdAtIso,
        nowIso
      )
      .run();

    const created = await c.env.DB.prepare('SELECT * FROM job_postings WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapJobPosting(created!), 201);
  } catch (err) {
    if (err instanceof ValidationError) {
      return c.json({ message: err.message }, 400);
    }
    console.error(JSON.stringify({ message: 'create job error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error creating job posting' }, 500);
  }
});

careersRoutes.put('/jobs/:id', protect, adminOnly, async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json<{
      title?: string;
      department?: string;
      location?: string;
      employmentType?: string;
      description?: string;
      requirements?: string[] | string;
      isActive?: boolean;
      postedDate?: string;
      createdAt?: string;
    }>();

    const existing = await c.env.DB.prepare('SELECT * FROM job_postings WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();
    if (!existing) return c.json({ message: 'Job not found' }, 404);

    const nextReqsJson =
      body?.requirements !== undefined
        ? JSON.stringify(normalizeRequirements(body.requirements))
        : String(existing.requirements || '[]');

    const nowIso = new Date().toISOString();
    const rawPostingDate = body?.postedDate !== undefined ? body.postedDate : body?.createdAt;
    const manualTimestamp =
      rawPostingDate !== undefined ? resolvePostingTimestamp(rawPostingDate) : null;
    const nextCreatedAt = manualTimestamp || String(existing.created_at || nowIso);

    await c.env.DB.prepare(
      `UPDATE job_postings
       SET title = ?, department = ?, location = ?, employment_type = ?,
           description = ?, requirements = ?, is_active = ?, created_at = ?, updated_at = ?
       WHERE id = ?`
    )
      .bind(
        body?.title !== undefined ? String(body.title).trim() : String(existing.title),
        body?.department !== undefined ? String(body.department).trim() : String(existing.department),
        body?.location !== undefined ? String(body.location).trim() : String(existing.location),
        body?.employmentType !== undefined ? String(body.employmentType).trim() : String(existing.employment_type),
        body?.description !== undefined ? String(body.description).trim() : String(existing.description),
        nextReqsJson,
        typeof body?.isActive === 'boolean' ? (body.isActive ? 1 : 0) : Number(existing.is_active ?? 1),
        nextCreatedAt,
        nowIso,
        id
      )
      .run();

    const updated = await c.env.DB.prepare('SELECT * FROM job_postings WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapJobPosting(updated!));
  } catch (err) {
    if (err instanceof ValidationError) {
      return c.json({ message: err.message }, 400);
    }
    console.error(JSON.stringify({ message: 'update job error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error updating job' }, 500);
  }
});

careersRoutes.get('/applications', protect, adminOnly, async (c) => {
  try {
    const jobId = c.req.query('jobId');
    const res = jobId
      ? await c.env.DB.prepare(
          `SELECT a.*, j.title AS job_title, j.department AS job_department
           FROM job_applications a
           LEFT JOIN job_postings j ON a.job_id = j.id
           WHERE a.job_id = ?
           ORDER BY a.created_at DESC`
        )
          .bind(jobId)
          .all<Record<string, unknown>>()
      : await c.env.DB.prepare(
          `SELECT a.*, j.title AS job_title, j.department AS job_department
           FROM job_applications a
           LEFT JOIN job_postings j ON a.job_id = j.id
           ORDER BY a.created_at DESC`
        ).all<Record<string, unknown>>();

    const origin = new URL(c.req.url).origin;
    const apps = await Promise.all(
      (res.results || []).map(async (row) => {
        const mapped = mapJobApplication(row);
        if (mapped.resumeUrl) {
          mapped.resumeUrl = await resolveR2SignedUrl(mapped.resumeUrl, origin, c.env.JWT_SECRET);
        }
        return mapped;
      })
    );

    return c.json(apps);
  } catch (err) {
    console.error(JSON.stringify({ message: 'get applications error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error fetching applications' }, 500);
  }
});

careersRoutes.put('/applications/:id/status', protect, adminOnly, async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json<{ status?: string }>();
    const status = String(body?.status || '');
    const allowedStatuses = ['Pending', 'Reviewed', 'Interview', 'Rejected', 'Hired'];

    if (!allowedStatuses.includes(status)) {
      return c.json({ message: 'Invalid application status' }, 400);
    }

    const existing = await c.env.DB.prepare('SELECT id FROM job_applications WHERE id = ? LIMIT 1').bind(id).first();
    if (!existing) return c.json({ message: 'Application not found' }, 404);

    await c.env.DB.prepare('UPDATE job_applications SET status = ?, updated_at = ? WHERE id = ?')
      .bind(status, new Date().toISOString(), id)
      .run();

    const updated = await c.env.DB.prepare('SELECT * FROM job_applications WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapJobApplication(updated!));
  } catch (err) {
    console.error(JSON.stringify({ message: 'update app status error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error updating application status' }, 500);
  }
});

export default careersRoutes;
