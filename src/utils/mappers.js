// FORMAT DATE OBJECT OR STRING TO YYYY-MM-DD
function formatDateOnly(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 10);
}

// MAP MYSQL EQUIPMENT ROW TO FRONTEND JSON CONTRACT
function toApiEquipment(row) {
  return {
    id: Number(row.equipment_id ?? row.id),
    name: String(row.name),
    category: String(row.category_name ?? row.category),
    depot: String(row.depot_name ?? row.depot),
    dailyRate: Number(row.daily_rate ?? row.dailyRate),
    status: row.status === 'available' ? 'available' : 'unavailable'
  };
}

// MAP MYSQL BOOKING HEADER AND LINE ROWS TO PUBLIC JSON CONTRACT
function toApiBooking(bookingRow, lineRows = []) {
  return {
    id: Number(bookingRow.booking_id ?? bookingRow.id),
    customerId: Number(bookingRow.customer_id),
    startDate: formatDateOnly(bookingRow.start_date),
    endDate: formatDateOnly(bookingRow.end_date),
    status: String(bookingRow.status),
    items: lineRows.map((line) => ({
      equipmentId: Number(line.equipment_id),
      quantity: Number(line.quantity ?? 1)
    }))
  };
}

// MAP MONGODB REPORT DOCUMENT TO PUBLIC JSON CONTRACT
function toApiReport(doc) {
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: String(plain._id),
    equipmentId: Number(plain.equipmentId),
    notes: String(plain.notes),
    checklist: Array.isArray(plain.checklist) ? plain.checklist : [],
    damageFlag: Boolean(plain.damageFlag),
    createdAt: plain.createdAt || null
  };
}

module.exports = {
  formatDateOnly,
  toApiEquipment,
  toApiBooking,
  toApiReport
};