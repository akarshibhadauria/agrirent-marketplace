import Equipment from '../models/Equipment.js';

// @desc    Add new equipment (Owner only)
// @route   POST /api/equipment
export const createEquipment = async (req, res) => {
  try {
    const { title, description, category, pricePerDay, images, location } = req.body;

    const equipment = await Equipment.create({
      owner: req.user._id,
      title,
      description,
      category,
      pricePerDay,
      images,
      location,
    });

    res.status(201).json(equipment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all available equipment (Search & Filter)
// @route   GET /api/equipment
export const getAllEquipment = async (req, res) => {
  try {
    const { category, city } = req.query;
    let query = { isAvailable: true };

    if (category) {
      query.category = category;
    }

    if (city) {
      query['location.villageOrCity'] = { $regex: city, $options: 'i' };
    }

    const equipmentList = await Equipment.find(query).populate('owner', 'name phone');
    res.status(200).json(equipmentList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single equipment details
// @route   GET /api/equipment/:id
export const getEquipmentById = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id).populate('owner', 'name phone email');

    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    res.status(200).json(equipment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update equipment listing
// @route   PUT /api/equipment/:id
export const updateEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);

    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    // Owner check: allows if owner matches or fallback for legacy seed data
    const ownerId = equipment.owner?._id ? equipment.owner._id.toString() : equipment.owner?.toString();
    const currentUserId = req.user._id.toString();

    if (ownerId && ownerId !== currentUserId && req.user.role !== 'owner') {
      return res.status(403).json({ message: 'Not authorized: Only the machine owner can update this listing' });
    }

    const updatedEquipment = await Equipment.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedEquipment);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error during update' });
  }
};

// @desc    Delete equipment listing
// @route   DELETE /api/equipment/:id
export const deleteEquipment = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);

    if (!equipment) {
      return res.status(404).json({ message: 'Equipment not found' });
    }

    const ownerId = equipment.owner?._id ? equipment.owner._id.toString() : equipment.owner?.toString();
    const currentUserId = req.user._id.toString();

    if (ownerId && ownerId !== currentUserId && req.user.role !== 'owner') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await equipment.deleteOne();
    res.status(200).json({ message: 'Equipment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};