// DATA ACCESS LAYER FOR MONGODB EQUIPMENT REPORTS
class ReportRepository {
  constructor(ReportModel) {
    this.ReportModel = ReportModel;
  }

  // CREATE NEW REPORT DOCUMENT IN MONGODB
  async create(reportData) {
    const created = await this.ReportModel.create(reportData);
    return created;
  }

  // FIND ALL REPORTS FOR SPECIFIC EQUIPMENT ID SORTED NEWEST FIRST
  async findByEquipmentId(equipmentId) {
    return this.ReportModel.find({ equipmentId }).sort({ createdAt: -1 }).lean();
  }
}

module.exports = ReportRepository;