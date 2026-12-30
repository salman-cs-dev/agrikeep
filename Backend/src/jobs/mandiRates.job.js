const cron = require("node-cron");
const { getLiveMandiRates } = require("../services/amis.service");
const { storeMandiRates } = require("../services/mandiRates.service");

const DEFAULT_SCHEDULE = "0 9 * * *";
const DEFAULT_TIMEZONE = "Asia/Karachi";

const runMandiRatesSync = async () => {
  const rates = await getLiveMandiRates({ force: true, allowStale: false });
  const count = await storeMandiRates(rates.crops);

  console.log(
    `[mandi-rates] synced ${count} crops from ${rates.source} at ${new Date().toISOString()}`
  );

  return rates;
};

const startMandiRatesJob = () => {
  const schedule = process.env.MANDI_RATES_CRON || DEFAULT_SCHEDULE;
  const timezone = process.env.MANDI_RATES_CRON_TZ || DEFAULT_TIMEZONE;

  if (!cron.validate(schedule)) {
    console.error(
      `[mandi-rates] invalid cron expression "${schedule}", daily sync disabled`
    );
    return null;
  }

  const task = cron.schedule(
    schedule,
    async () => {
      try {
        await runMandiRatesSync();
      } catch (error) {
        console.error("[mandi-rates] daily sync failed:", error.message);
      }
    },
    {
      timezone,
      noOverlap: true,
      name: "mandi-rates-daily",
    }
  );

  console.log(
    `[mandi-rates] daily sync scheduled at "${schedule}" (${timezone})`
  );

  return task;
};

module.exports = {
  startMandiRatesJob,
  runMandiRatesSync,
};
