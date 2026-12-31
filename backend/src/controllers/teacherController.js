import Teacher from '../models/Teacher.js';
import User from '../models/User.js';

async function generateUniqueCode() {
  let code;
  let exists = true;
  while (exists) {
    code = String(Math.floor(1000000000 + Math.random() * 9000000000));
    exists = await Teacher.exists({ code });
  }
  return code;
}

function normalizeDegrees(degrees = []) {
  return degrees.map((d) => ({
    type: d.type,
    school: d.school,
    major: d.major,
    year: d.year !== '' && d.year !== null && d.year !== undefined ? Number(d.year) : undefined,
    isGraduated: Boolean(d.isGraduated),
  }));
}

function formatTeacher(teacher) {
  const user = teacher.userId || {};
  return {
    _id: teacher._id,
    code: teacher.code,
    name: user.name || '',
    email: user.email || '',
    phoneNumber: user.phoneNumber || '',
    isActive: teacher.isActive,
    address: user.address || '',
    identity: user.identity || '',
    dob: user.dob || null,
    startDate: teacher.startDate || null,
    endDate: teacher.endDate || null,
    teacherPositions: (teacher.teacherPositions || []).map((p) => ({
      _id: p._id,
      code: p.code,
      name: p.name,
      des: p.des,
      isActive: p.isActive,
    })),
    degrees: (teacher.degrees || []).map((d) => ({
      type: d.type,
      school: d.school,
      major: d.major,
      year: d.year,
      isGraduated: d.isGraduated,
    })),
  };
}

// 1.1 & 1.2: GET /teachers?page=1&limit=10
export async function getTeachers(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
    const search = (req.query.search || '').trim();

    const query = { isDeleted: false };
    if (search) {
      const matchedUsers = await User.find({
        isDeleted: false,
        $or: [
          { name: new RegExp(search, 'i') },
          { email: new RegExp(search, 'i') },
          { phoneNumber: new RegExp(search, 'i') },
        ],
      }).select('_id');

      query.$or = [
        { code: new RegExp(search, 'i') },
        { userId: { $in: matchedUsers.map((u) => u._id) } },
      ];
    }

    const [teachers, total] = await Promise.all([
      Teacher.find(query)
        .populate('userId')
        .populate('teacherPositions')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Teacher.countDocuments(query),
    ]);

    res.json({
      data: teachers.map(formatTeacher),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
}

// 1.3: POST /teachers
export async function createTeacher(req, res, next) {
  try {
    const {
      name,
      email,
      phoneNumber,
      address,
      identity,
      dob,
      startDate,
      endDate,
      teacherPositions,
      degrees,
    } = req.body;

    const normalizedEmail = email?.trim().toLowerCase();
    if (!normalizedEmail) {
      return res.status(400).json({ message: 'Email là bắt buộc' });
    }

    const existed = await User.findOne({ email: normalizedEmail });
    if (existed) {
      return res.status(400).json({ message: 'Email đã tồn tại' });
    }

    const user = await User.create({
      name: name?.trim(),
      email: normalizedEmail,
      phoneNumber: phoneNumber?.trim(),
      address: address?.trim(),
      identity: identity?.trim(),
      dob,
      role: 'TEACHER',
    });

    const code = await generateUniqueCode();
    const teacher = await Teacher.create({
      userId: user._id,
      code,
      startDate: startDate || Date.now(),
      endDate: endDate || null,
      teacherPositions: teacherPositions || [],
      degrees: normalizeDegrees(degrees),
    });

    const populated = await Teacher.findById(teacher._id)
      .populate('userId')
      .populate('teacherPositions');

    res.status(201).json({
      message: 'Tạo giáo viên thành công',
      data: formatTeacher(populated),
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Email hoặc mã giáo viên đã tồn tại' });
    }
    next(err);
  }
}

// GET /teachers/:id
export async function getTeacherById(req, res, next) {
  try {
    const teacher = await Teacher.findOne({ _id: req.params.id, isDeleted: false })
      .populate('userId')
      .populate('teacherPositions');
    if (!teacher) {
      return res.status(404).json({ message: 'Không tìm thấy giáo viên' });
    }
    res.json({ data: formatTeacher(teacher) });
  } catch (err) {
    next(err);
  }
}

// PUT /teachers/:id
export async function updateTeacher(req, res, next) {
  try {
    const teacher = await Teacher.findOne({ _id: req.params.id, isDeleted: false });
    const user = teacher && (await User.findById(teacher.userId));
    if (!teacher || !user) {
      return res.status(404).json({ message: 'Không tìm thấy giáo viên' });
    }

    const { email, dob, startDate, endDate, isActive, teacherPositions, degrees } = req.body;

    if (email !== undefined) {
      const normalizedEmail = email?.trim().toLowerCase();
      if (!normalizedEmail) {
        return res.status(400).json({ message: 'Email là bắt buộc' });
      }
      if (await User.exists({ email: normalizedEmail, _id: { $ne: user._id } })) {
        return res.status(400).json({ message: 'Email đã tồn tại' });
      }
      user.email = normalizedEmail;
    }
    for (const field of ['name', 'phoneNumber', 'address', 'identity']) {
      if (req.body[field] !== undefined) user[field] = req.body[field]?.trim();
    }
    if (dob !== undefined) user.dob = dob;

    if (startDate !== undefined) teacher.startDate = startDate;
    if (endDate !== undefined) teacher.endDate = endDate;
    if (isActive !== undefined) teacher.isActive = isActive;
    if (teacherPositions !== undefined) teacher.teacherPositions = teacherPositions;
    if (degrees !== undefined) teacher.degrees = normalizeDegrees(degrees);

    // Kiểm tra cả hai trước khi lưu để không cập nhật dở dang
    await Promise.all([user.validate(), teacher.validate()]);
    await user.save();
    await teacher.save();

    const populated = await Teacher.findById(teacher._id)
      .populate('userId')
      .populate('teacherPositions');
    res.json({ message: 'Cập nhật giáo viên thành công', data: formatTeacher(populated) });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Email đã tồn tại' });
    }
    next(err);
  }
}
