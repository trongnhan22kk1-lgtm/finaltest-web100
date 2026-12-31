import TeacherPosition from '../models/TeacherPosition.js';

// 1.4: GET /teacher-positions
export async function getPositions(req, res, next) {
  try {
    const data = await TeacherPosition.find({ isDeleted: false }).sort({ createdAt: 1 });
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

// 1.5: POST /teacher-positions
export async function createPosition(req, res, next) {
  try {
    const { code, name, des, isActive } = req.body;
    const normalizedCode = code?.trim().toUpperCase();

    if (!normalizedCode) {
      return res.status(400).json({ message: 'Mã vị trí là bắt buộc' });
    }

    const existed = await TeacherPosition.findOne({ code: normalizedCode });
    if (existed) {
      return res.status(400).json({ message: 'Mã vị trí công tác đã tồn tại' });
    }

    const pos = await TeacherPosition.create({
      code: normalizedCode,
      name: name?.trim(),
      des: des?.trim(),
      isActive: isActive ?? true,
    });

    res.status(201).json({
      message: 'Tạo vị trí công tác thành công',
      data: pos,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Mã vị trí công tác đã tồn tại' });
    }
    next(err);
  }
}

// PUT /teacher-positions/:id
export async function updatePosition(req, res, next) {
  try {
    const pos = await TeacherPosition.findOne({ _id: req.params.id, isDeleted: false });
    if (!pos) {
      return res.status(404).json({ message: 'Không tìm thấy vị trí công tác' });
    }

    const { code, name, des, isActive } = req.body;
    if (code !== undefined) pos.code = code;
    if (name !== undefined) pos.name = name;
    if (des !== undefined) pos.des = des;
    if (isActive !== undefined) pos.isActive = isActive;
    await pos.save();

    res.json({ message: 'Cập nhật vị trí công tác thành công', data: pos });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Mã vị trí công tác đã tồn tại' });
    }
    next(err);
  }
}
