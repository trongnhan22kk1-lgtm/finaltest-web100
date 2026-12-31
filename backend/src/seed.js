import { readFile } from 'node:fs/promises';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Teacher from './models/Teacher.js';
import TeacherPosition from './models/TeacherPosition.js';

dotenv.config();

const { EJSON } = mongoose.mongo.BSON;

// Đổi bậc học sang các giá trị đang dùng ở DegreeTable (frontend)
const DEGREE_TYPES = { Bachelor: 'Cử nhân', Master: 'Thạc sĩ', Doctorate: 'Tiến sĩ' };

// File mock là bản export của MongoDB ($oid, $date) nên cần đọc bằng EJSON
async function readMock(fileName) {
  const text = await readFile(new URL(`./data/${fileName}`, import.meta.url), 'utf8');
  return EJSON.parse(text);
}

// Chỉ thêm bản ghi chưa có (theo _id), không ghi đè dữ liệu đã chỉnh sửa
async function insertMissing(Model, docs) {
  const result = await Model.bulkWrite(
    docs.map(({ _id, __v, ...fields }) => ({
      updateOne: {
        filter: { _id },
        update: { $setOnInsert: fields },
        upsert: true,
        timestamps: false,
      },
    }))
  );
  console.log(`${Model.modelName}: thêm mới ${result.upsertedCount}/${docs.length}`);
}

async function seed() {
  const [users, positions, teachers] = await Promise.all([
    readMock('school.users.json'),
    readMock('school.teacherpositions.json'),
    readMock('school.teachers.json'),
  ]);

  const userIds = new Set(users.map((u) => String(u._id)));
  const validTeachers = teachers.filter((t) => userIds.has(String(t.userId)));
  const skipped = teachers.filter((t) => !userIds.has(String(t.userId)));
  if (skipped.length) {
    console.warn('Bỏ qua giáo viên không có user tương ứng:', skipped.map((t) => t.code).join(', '));
  }

  await connectDB();
  await insertMissing(User, users);

  // Mọi vị trí và giáo viên trong file mock đều có isDeleted: true,
  // nên phải đặt lại false thì API mới trả về.
  await insertMissing(
    TeacherPosition,
    positions.map((p) => ({ ...p, isDeleted: false }))
  );
  await insertMissing(
    Teacher,
    validTeachers.map(({ teacherPositionsId, ...t }) => ({
      ...t,
      isDeleted: false,
      teacherPositions: teacherPositionsId,
      degrees: t.degrees.map((d) => ({ ...d, type: DEGREE_TYPES[d.type] || d.type })),
    }))
  );
}

try {
  await seed();
} catch (err) {
  console.error('Seed thất bại:', err);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
