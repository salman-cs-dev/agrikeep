const { HisabType, HisabPerson } = require("../models");
const { response } = require("../utils/helpers");
const {
  validateCreateHisabType,
  validateUpdateHisabType,
  validateCreatePerson,
  validateAddEntry,
  validateUpdatePerson,
  validateAddPayment,
} = require("../utils/validators");


const getPersonTotal = person => person.entries.reduce((sum, entry) => sum + entry.quantity * person.rate, 0);

const getPersonPaid = person => (person.payments || []).reduce((sum, payment) => sum + payment.amount, 0);

const getCycleDebtRemaining = cycle => {
  const debtPaid = (cycle.debtPayments || []).reduce((sum, payment) => sum + payment.amount, 0);
  return Math.max(0, cycle.pendingAmount - debtPaid);
};

const hasPersonHisab = person =>
  getPersonTotal(person) > 0 ||
  (person.previousCycles || []).some(cycle => getCycleDebtRemaining(cycle) > 0);

const getLastEntryDate = person => person.entries.reduce((latest, entry) => (!latest || entry.date > latest ? entry.date : latest), null);

const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const rolloverCycleIfDue = async person => {
  if (!person.cycleLengthDays) return;

  if (!person.cycleStartDate) {
    person.cycleStartDate = new Date();
    await person.save();
    return;
  }

  const cycleEndDate = addDays(person.cycleStartDate, person.cycleLengthDays);
  if (Date.now() < cycleEndDate.getTime()) return;

  const totalAmount = getPersonTotal(person);
  const paidDuringCycle = getPersonPaid(person);
  const pendingAmount = Math.max(0, totalAmount - paidDuringCycle);

  if (pendingAmount > 0) {
    person.previousCycles.push({
      startDate: person.cycleStartDate,
      endDate: cycleEndDate,
      totalAmount,
      paidDuringCycle,
      pendingAmount
    });
  }

  person.entries = [];
  person.payments = [];
  person.cycleStartDate = new Date();

  await person.save();
};

const buildPersonView = person => {
  const totalAmount = getPersonTotal(person);
  const totalPaid = getPersonPaid(person);

  const cycleEndDate =
    person.cycleLengthDays && person.cycleStartDate
      ? addDays(person.cycleStartDate, person.cycleLengthDays)
      : null;

  const previousCycles = (person.previousCycles || []).map(cycle => {
    const debtPaid = (cycle.debtPayments || []).reduce((sum, payment) => sum + payment.amount, 0);

    return {
      id: cycle._id,
      startDate: cycle.startDate,
      endDate: cycle.endDate,
      totalAmount: cycle.totalAmount,
      paidDuringCycle: cycle.paidDuringCycle,
      pendingAmount: cycle.pendingAmount,
      debtPaid,
      debtRemaining: getCycleDebtRemaining(cycle)
    };
  });

  return {
    id: person._id,
    name: person.name,
    type: person.type,
    rate: person.rate,
    entries: person.entries,
    payments: person.payments || [],
    totalAmount,
    totalPaid,
    remainingAmount: Math.max(0, totalAmount - totalPaid),
    lastEntryDate: getLastEntryDate(person),
    cycleLengthDays: person.cycleLengthDays || null,
    cycleStartDate: person.cycleStartDate || null,
    cycleEndDate,
    previousCycles
  };
};

module.exports = {
  getHisabTypes: async (req, res) => {
    const types = await HisabType.find({ farmer: req.farmer.id }).sort({ createdAt: 1 }).lean();
    const people = await HisabPerson.find({ farmer: req.farmer.id }).lean();

    const typesWithSummary = types.map(type => {
      const typePeople = people.filter(person => String(person.type) === String(type._id));
      const totalAmount = typePeople.reduce((sum, person) => sum + getPersonTotal(person), 0);
      const totalPaid = typePeople.reduce((sum, person) => sum + getPersonPaid(person), 0);
      const totalQuantity = typePeople.reduce(
        (sum, person) => sum + person.entries.reduce((entrySum, entry) => entrySum + entry.quantity, 0),
        0
      );
      const lastEntryDate = typePeople.reduce((latest, person) => {
        const personLatest = getLastEntryDate(person);
        return personLatest && (!latest || personLatest > latest) ? personLatest : latest;
      }, null);

      return {
        id: type._id,
        name: type.name,
        icon: type.icon,
        unit: type.unit,
        peopleCount: typePeople.length,
        totalAmount,
        totalPaid,
        remainingAmount: Math.max(0, totalAmount - totalPaid),
        totalQuantity,
        lastEntryDate
      };
    });

    return response.success(res, "Hisab types fetched successfully", 200, { types: typesWithSummary });
  },

  createHisabType: async (req, res) => {
    const { value, error } = validateCreateHisabType(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { name, unit } = value;
    const type = await HisabType.create({
      farmer: req.farmer.id,
      name,
      unit,
    });

    return response.success(res, "Hisab category added successfully", 201, {
      type: { id: type._id, name: type.name, unit: type.unit }
    });
  },

  updateHisabType: async (req, res) => {
    const { typeId } = req.params;
    const { value, error } = validateUpdateHisabType(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const type = await HisabType.findOne({ _id: typeId, farmer: req.farmer.id });
    if (!type) {
      return response.fail(res, "Hisab category not found", 404);
    }

    type.name = value.name;
    type.unit = value.unit;
    await type.save();

    return response.success(res, "Hisab category updated successfully", 200, {
      type: { id: type._id, name: type.name, icon: type.icon, unit: type.unit }
    });
  },

  deleteHisabType: async (req, res) => {
    const { typeId } = req.params;

    const type = await HisabType.findOne({ _id: typeId, farmer: req.farmer.id });
    if (!type) {
      return response.fail(res, "Hisab category not found", 404);
    }

    const people = await HisabPerson.find({ farmer: req.farmer.id, type: typeId });

    if (people.some(hasPersonHisab)) {
      return response.fail(
        res,
        "This hisab category cannot be deleted because it contains people with a non-zero hisab",
        400
      );
    }

    await HisabPerson.deleteMany({ farmer: req.farmer.id, type: typeId });
    await type.deleteOne();

    return response.success(res, "Hisab category deleted successfully", 200);
  },

  getPeopleByType: async (req, res) => {
    const { typeId } = req.params;

    const type = await HisabType.findOne({ _id: typeId, farmer: req.farmer.id }).lean();

    if (!type) {
      return response.fail(res, "Hisab category not found", 404);
    }

    const people = await HisabPerson.find({ farmer: req.farmer.id, type: typeId }).sort({ createdAt: -1 });

    for (const person of people) {
      await rolloverCycleIfDue(person);
    }

    return response.success(res, "People fetched successfully", 200, {
      type: { id: type._id, name: type.name, icon: type.icon, unit: type.unit },
      people: people.map(buildPersonView),
    });
  },

  createPerson: async (req, res) => {
    const { typeId } = req.params;

    const type = await HisabType.findOne({ _id: typeId, farmer: req.farmer.id });

    if (!type) {
      return response.fail(res, "Hisab category not found", 404);
    }

    const { value, error } = validateCreatePerson(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { name, rate, date, quantity, cycleLengthDays } = value;
    const person = await HisabPerson.create({
      farmer: req.farmer.id,
      type: typeId,
      name,
      rate,
      entries: [{ date, quantity }],
      cycleLengthDays: cycleLengthDays ?? null,
      cycleStartDate: cycleLengthDays ? new Date() : null
    });

    return response.success(res, "Person added successfully", 201, { person: buildPersonView(person) });
  },

  getPersonDetail: async (req, res) => {
    const { personId } = req.params;

    const person = await HisabPerson.findOne({ _id: personId, farmer: req.farmer.id }).populate("type", "name unit");
    if (!person) {
      return response.fail(res, "Hisab record not found", 404);
    }

    await rolloverCycleIfDue(person);

    return response.success(res, "Person fetched successfully", 200, { person: buildPersonView(person) });
  },

  addEntry: async (req, res) => {
    const { personId } = req.params;
    const { value, error } = validateAddEntry(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { date, quantity } = value;

    const person = await HisabPerson.findOne({ _id: personId, farmer: req.farmer.id });
    if (!person) {
      return response.fail(res, "Hisab record not found", 404);
    }

    const targetDate = new Date(date).toDateString();
    const existing = person.entries.find(entry => new Date(entry.date).toDateString() === targetDate);

    if (existing) {
      existing.quantity = quantity;
    } else {
      person.entries.push({ date, quantity });
    }

    await person.save();
    await person.populate("type", "name  unit");

    return response.success(res, "Entry saved successfully", 200, { person: buildPersonView(person) });
  },

  addPayment: async (req, res) => {
    const { personId } = req.params;
    const { value, error } = validateAddPayment(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { date, amount } = value;

    const person = await HisabPerson.findOne({ _id: personId, farmer: req.farmer.id });
    if (!person) {
      return response.fail(res, "Hisab record not found", 404);
    }

    const remaining = getPersonTotal(person) - getPersonPaid(person);

    if (amount > remaining) {
      return response.fail(res, "Payment amount cannot exceed the remaining balance", 400);
    }

    person.payments.push({ date, amount });
    await person.save();
    await person.populate("type", "name unit");

    return response.success(res, "Payment recorded successfully", 200, { person: buildPersonView(person) });
  },

  addCycleDebtPayment: async (req, res) => {
    const { personId, cycleId } = req.params;
    const { value, error } = validateAddPayment(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { date, amount } = value;

    const person = await HisabPerson.findOne({ _id: personId, farmer: req.farmer.id });
    if (!person) {
      return response.fail(res, "Hisab record not found", 404);
    }

    const cycle = person.previousCycles.id(cycleId);
    if (!cycle) {
      return response.fail(res, "Cycle not found", 404);
    }

    const debtPaid = cycle.debtPayments.reduce((sum, payment) => sum + payment.amount, 0);
    const debtRemaining = cycle.pendingAmount - debtPaid;

    if (amount > debtRemaining) {
      return response.fail(res, "Payment amount cannot exceed the remaining debt for this cycle", 400);
    }

    cycle.debtPayments.push({ date, amount });
    await person.save();
    await person.populate("type", "name unit");

    return response.success(res, "Payment recorded successfully", 200, { person: buildPersonView(person) });
  },

  updatePerson: async (req, res) => {
    const { personId } = req.params;
    const { value, error } = validateUpdatePerson(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { name, rate, cycleLengthDays } = value;

    const person = await HisabPerson.findOne({ _id: personId, farmer: req.farmer.id });

    if (!person) {
      return response.fail(res, "Hisab record not found", 404);
    }

    person.name = name;
    person.rate = rate;

    if (cycleLengthDays !== undefined) {
      person.cycleLengthDays = cycleLengthDays;

      if (cycleLengthDays === null) {
        person.cycleStartDate = null;
      } else if (!person.cycleStartDate) {
        person.cycleStartDate = new Date();
      }
    }

    await person.save();
    await person.populate("type", "name unit");

    return response.success(res, "Person updated successfully", 200, { person: buildPersonView(person) });
  },

  deletePerson: async (req, res) => {
    const { personId } = req.params;

    const person = await HisabPerson.findOneAndDelete({ _id: personId, farmer: req.farmer.id });

    if (!person) {
      return response.fail(res, "Hisab record of This person not found", 404);
    }

    return response.success(res, "Person deleted successfully", 200);
  },

  settlePerson: async (req, res) => {
    const { personId } = req.params;

    const person = await HisabPerson.findOne({ _id: personId, farmer: req.farmer.id });
    if (!person) {
      return response.fail(res, "Hisab record not found", 404);
    }

    person.entries = [];
    person.payments = [];
    await person.save();
    await person.populate("type", "name unit");

    return response.success(res, "Payment marked as done", 200, { person: buildPersonView(person) });
  },
};