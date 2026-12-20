import { getStorageStatus } from '../config/db.js';
import { getMemoryStore, generateId } from '../data/memoryStore.js';
import {
  User,
  Universe,
  Movie,
  Series,
  Character,
  Event,
  StoryArc,
  Relationship,
  Timeline,
  ResearchSource,
  ContinuityIssue,
  CreatorProject,
  AIConversation,
  AgentTask,
} from '../models/index.js';

const COLLECTIONS = {
  users: { model: User, key: 'users', prefix: 'user' },
  universes: { model: Universe, key: 'universes', prefix: 'univ' },
  movies: { model: Movie, key: 'movies', prefix: 'mov' },
  series: { model: Series, key: 'series', prefix: 'ser' },
  characters: { model: Character, key: 'characters', prefix: 'char' },
  events: { model: Event, key: 'events', prefix: 'evt' },
  storyArcs: { model: StoryArc, key: 'storyArcs', prefix: 'arc' },
  relationships: { model: Relationship, key: 'relationships', prefix: 'rel' },
  timelines: { model: Timeline, key: 'timelines', prefix: 'tl' },
  researchSources: { model: ResearchSource, key: 'researchSources', prefix: 'src' },
  continuityIssues: { model: ContinuityIssue, key: 'continuityIssues', prefix: 'iss' },
  creatorProjects: { model: CreatorProject, key: 'creatorProjects', prefix: 'proj' },
  aiConversations: { model: AIConversation, key: 'aiConversations', prefix: 'conv' },
  agentTasks: { model: AgentTask, key: 'agentTasks', prefix: 'task' },
};

function normalizeDoc(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  plain.id = String(plain._id ?? plain.id);
  plain._id = plain.id;
  return plain;
}

function matchesFilter(item, filter = {}) {
  return Object.entries(filter).every(([k, v]) => {
    if (v === undefined) return true;
    const val = k === 'id' ? String(item._id ?? item.id) : item[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      if ('$in' in v) return v.$in.map(String).includes(String(val));
      if ('$ne' in v) return String(val) !== String(v.$ne);
      if ('$regex' in v) {
        const re = v.$regex instanceof RegExp ? v.$regex : new RegExp(v.$regex, v.$options || 'i');
        return re.test(String(val ?? ''));
      }
    }
    if (k === '_id' || k === 'id') return String(item._id ?? item.id) === String(v);
    return val === v;
  });
}

function isMongoReady() {
  return getStorageStatus().connected;
}

export async function listRecords(collection, filter = {}, { sort = null, limit = null } = {}) {
  const cfg = COLLECTIONS[collection];
  if (!cfg) throw new Error(`Unknown collection: ${collection}`);

  if (isMongoReady()) {
    let query = cfg.model.find(filter);
    if (sort) query = query.sort(sort);
    if (limit) query = query.limit(limit);
    const docs = await query.lean();
    return docs.map(normalizeDoc);
  }

  let items = getMemoryStore()[cfg.key].filter((item) => matchesFilter(item, filter));
  if (sort) {
    const entries = Object.entries(sort);
    items = [...items].sort((a, b) => {
      for (const [field, dir] of entries) {
        const av = a[field] ?? '';
        const bv = b[field] ?? '';
        if (av < bv) return dir < 0 ? 1 : -1;
        if (av > bv) return dir < 0 ? -1 : 1;
      }
      return 0;
    });
  }
  if (limit) items = items.slice(0, limit);
  return items.map(normalizeDoc);
}

export async function findOneRecord(collection, filter = {}) {
  const cfg = COLLECTIONS[collection];
  if (!cfg) throw new Error(`Unknown collection: ${collection}`);

  if (isMongoReady()) {
    try {
      const doc = await cfg.model.findOne(filter).lean();
      return normalizeDoc(doc);
    } catch {
      return null;
    }
  }

  const found = getMemoryStore()[cfg.key].find((item) => matchesFilter(item, filter));
  return normalizeDoc(found);
}

export async function findByIdRecord(collection, id) {
  if (!id) return null;
  if (isMongoReady()) {
    const cfg = COLLECTIONS[collection];
    try {
      const doc = await cfg.model.findById(id).lean();
      return normalizeDoc(doc);
    } catch {
      return null;
    }
  }
  return findOneRecord(collection, { _id: String(id) });
}

export async function createRecord(collection, payload) {
  const cfg = COLLECTIONS[collection];
  if (!cfg) throw new Error(`Unknown collection: ${collection}`);

  if (isMongoReady()) {
    const doc = await cfg.model.create(payload);
    return normalizeDoc(doc);
  }

  const now = new Date().toISOString();
  const id = payload._id ? String(payload._id) : generateId(cfg.prefix);
  const record = {
    ...payload,
    _id: id,
    id,
    createdAt: payload.createdAt || now,
    updatedAt: now,
  };
  getMemoryStore()[cfg.key].push(record);
  return normalizeDoc(record);
}

export async function updateRecord(collection, id, patch) {
  const cfg = COLLECTIONS[collection];
  if (!cfg) throw new Error(`Unknown collection: ${collection}`);

  if (isMongoReady()) {
    const doc = await cfg.model.findByIdAndUpdate(id, patch, { new: true }).lean();
    return normalizeDoc(doc);
  }

  const list = getMemoryStore()[cfg.key];
  const idx = list.findIndex((item) => String(item._id ?? item.id) === String(id));
  if (idx === -1) return null;
  const updated = {
    ...list[idx],
    ...patch,
    _id: list[idx]._id,
    id: String(list[idx]._id),
    updatedAt: new Date().toISOString(),
  };
  list[idx] = updated;
  return normalizeDoc(updated);
}

export async function deleteRecord(collection, id) {
  const cfg = COLLECTIONS[collection];
  if (!cfg) throw new Error(`Unknown collection: ${collection}`);

  if (isMongoReady()) {
    const doc = await cfg.model.findByIdAndDelete(id).lean();
    return normalizeDoc(doc);
  }

  const list = getMemoryStore()[cfg.key];
  const idx = list.findIndex((item) => String(item._id ?? item.id) === String(id));
  if (idx === -1) return null;
  const [removed] = list.splice(idx, 1);
  return normalizeDoc(removed);
}

export async function resolveUniverse(idOrSlug) {
  if (!idOrSlug) return null;
  const bySlug = await findOneRecord('universes', { slug: String(idOrSlug).toLowerCase() });
  if (bySlug) return bySlug;
  return findByIdRecord('universes', idOrSlug);
}

export async function safeUser(user) {
  if (!user) return null;
  const { passwordHash, ...rest } = user;
  return {
    ...rest,
    id: String(rest._id ?? rest.id),
  };
}
