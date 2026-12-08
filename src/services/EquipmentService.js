const { ApiError } = require('../utils/ApiError');
const { toApiEquipment } = require('../utils/mappers');

// BUSINESS LOGIC LAYER FOR EQUIPMENT OPERATIONS
class EquipmentService {
  constructor(repository) {
    this.repository = repository;
  }

  // LIST FILTERED AND SORTED EQUIPMENT
  async list(filters) {
    const rows = await this.repository.findAll(filters);
    return rows.map(toApiEquipment);
  }

  // RETRIEVE SINGLE EQUIPMENT ITEM OR THROW 404
  async getById(id) {
    const row = await this.repository.findById(id);
    if (!row) {
      throw new ApiError(404, 'NOT_FOUND', `Equipment ${id} not found`);
    }
    return toApiEquipment(row);
  }

  // CREATE NEW EQUIPMENT AFTER DUPLICATE CHECK
  async create(data) {
    const duplicate = await this.repository.existsDuplicate(data.name, data.depot);
    if (duplicate) {
      throw new ApiError(409, 'DUPLICATE_EQUIPMENT', `Equipment "${data.name}" already exists at depot "${data.depot}"`);
    }
    const created = await this.repository.create(data);
    return toApiEquipment(created);
  }

  // FULL REPLACEMENT (PUT) OF EXISTING EQUIPMENT
  async replace(id, data) {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new ApiError(404, 'NOT_FOUND', `Equipment ${id} not found`);
    }

    const duplicate = await this.repository.existsDuplicate(data.name, data.depot, id);
    if (duplicate) {
      throw new ApiError(409, 'DUPLICATE_EQUIPMENT', `Equipment "${data.name}" already exists at depot "${data.depot}"`);
    }

    const updated = await this.repository.update(id, data);
    return toApiEquipment(updated);
  }

  // PARTIAL UPDATE (PATCH) OF EXISTING EQUIPMENT
  async patch(id, partialData) {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new ApiError(404, 'NOT_FOUND', `Equipment ${id} not found`);
    }

    const targetName = partialData.name ?? existing.name;
    const targetDepot = partialData.depot ?? existing.depot_name;
    const duplicate = await this.repository.existsDuplicate(targetName, targetDepot, id);
    if (duplicate) {
      throw new ApiError(409, 'DUPLICATE_EQUIPMENT', `Equipment "${targetName}" already exists at depot "${targetDepot}"`);
    }

    const updated = await this.repository.update(id, partialData);
    return toApiEquipment(updated);
  }

  // DELETE EQUIPMENT ITEM OR THROW 404 / 409
  async remove(id) {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new ApiError(404, 'NOT_FOUND', `Equipment ${id} not found`);
    }
    await this.repository.remove(id);
  }
}

module.exports = EquipmentService;