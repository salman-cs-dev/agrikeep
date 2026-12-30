const getMonthlyCounts = async (Model, monthsBack = 12) => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - (monthsBack - 1), 1);

    const rows = await Model.aggregate([
        { $match: { createdAt: { $gte: start } } },
        {
            $group: {
                _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
                count: { $sum: 1 }
            }
        }
    ]);

    const countByKey = new Map(rows.map((row) => [`${row._id.year}-${row._id.month}`, row.count]));

    const series = [];

    for (let i = monthsBack - 1; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${date.getFullYear()}-${date.getMonth() + 1}`;

        series.push({
            month: date.toLocaleString("en-US", { month: "short" }),
            year: date.getFullYear(),
            count: countByKey.get(key) || 0
        });
    }

    return series;
};

module.exports = { getMonthlyCounts };