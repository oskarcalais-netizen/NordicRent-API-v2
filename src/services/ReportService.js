const { ApiError } = require('../utils/ApiError');
const { toApiReport } = require('../utils/mappers');

// BUSINESS LOGIC LAYER FOR MONGODB EQUIPMENT REPORTS
class ReportService {
  constructor(reportRepository, equipmentRepository) {
    this.reportRepository = reportRepository;
    this.equipmentRepository = equipmentRepository;
  }

  // CREATE REPORT AFTER VERIFYING EQUIPMENT EXISTS IN MYSQL
  async create(reportData) {
    const equipment = await this.equipmentRepository.findById(reportData.equipmentId);
    if (!equipment) {
      throw new ApiError(404, 'NOT_FOUND', `Equipment ${reportData.equipmentId} not found`);
    }

    const normalizedChecklist = Array.isArray(reportData.checklist)
      ? reportData.checklist.map((entry) =>
          typeof entry === 'string'
            ? { item: entry, passed: true }
            : entry
        )
      : [];

    const created = await this.reportRepository.create({
      ...reportData,
      checklist: normalizedChecklist,
    });
    return toApiReport(created);
  }

  // LIST ALL REPORTS FOR SPECIFIC EQUIPMENT ID
  async listByEquipmentId(equipmentId) {
    const equipment = await this.equipmentRepository.findById(equipmentId);
    if (!equipment) {
      throw new ApiError(404, 'NOT_FOUND', `Equipment ${equipmentId} not found`);
    }

    const docs = await this.reportRepository.findByEquipmentId(equipmentId);
    return docs.map(toApiReport);
  }
}

module.exports = ReportService;