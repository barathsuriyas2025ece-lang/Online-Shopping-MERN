const SALES_PERIODS = new Set(['day', 'month', 'year']);

const getDateParts = (date, timeZone) => {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(date);
    return Object.fromEntries(
        parts
            .filter(({ type }) => ['year', 'month', 'day'].includes(type))
            .map(({ type, value }) => [type, Number(value)])
    );
};

const getUtcDate = (parts, timeZone, hour = 0) => {
    const targetWallTime = Date.UTC(parts.year, parts.month - 1, parts.day, hour);
    const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
    });
    let timestamp = targetWallTime;

    for (let attempt = 0; attempt < 4; attempt += 1) {
        const localParts = Object.fromEntries(
            formatter.formatToParts(new Date(timestamp))
                .filter(({ type }) => ['year', 'month', 'day', 'hour', 'minute', 'second'].includes(type))
                .map(({ type, value }) => [type, Number(value)])
        );
        const representedWallTime = Date.UTC(
            localParts.year,
            localParts.month - 1,
            localParts.day,
            localParts.hour,
            localParts.minute,
            localParts.second
        );
        const correction = targetWallTime - representedWallTime;
        if (correction === 0) break;
        timestamp += correction;
    }

    return new Date(timestamp);
};

const addCalendarDays = (parts, days) => {
    const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days));
    return {
        year: date.getUTCFullYear(),
        month: date.getUTCMonth() + 1,
        day: date.getUTCDate()
    };
};

const createSalesPeriod = (period, timeZone, now = new Date()) => {
    if (!SALES_PERIODS.has(period)) {
        throw new RangeError('Sales period must be day, month, or year');
    }

    const currentDate = getDateParts(now, timeZone);
    let startParts;
    let endParts;
    let groupUnit;

    if (period === 'day') {
        startParts = currentDate;
        endParts = addCalendarDays(currentDate, 1);
        groupUnit = 'hour';
    } else if (period === 'month') {
        startParts = { ...currentDate, day: 1 };
        endParts = currentDate.month === 12
            ? { year: currentDate.year + 1, month: 1, day: 1 }
            : { year: currentDate.year, month: currentDate.month + 1, day: 1 };
        groupUnit = 'day';
    } else {
        startParts = { year: currentDate.year, month: 1, day: 1 };
        endParts = { year: currentDate.year + 1, month: 1, day: 1 };
        groupUnit = 'month';
    }

    const start = getUtcDate(startParts, timeZone);
    const end = getUtcDate(endParts, timeZone);
    const buckets = [];

    if (period === 'day') {
        const hourFormatter = new Intl.DateTimeFormat('en-GB', {
            timeZone,
            hour: '2-digit',
            hourCycle: 'h23'
        });
        for (let timestamp = start.getTime(); timestamp < end.getTime(); timestamp += 60 * 60 * 1000) {
            const date = new Date(timestamp);
            buckets.push({
                key: date.toISOString(),
                label: `${hourFormatter.format(date)}:00`
            });
        }
    } else if (period === 'month') {
        const daysInMonth = new Date(Date.UTC(startParts.year, startParts.month, 0)).getUTCDate();
        for (let day = 1; day <= daysInMonth; day += 1) {
            const date = getUtcDate({ ...startParts, day }, timeZone);
            buckets.push({ key: date.toISOString(), label: String(day) });
        }
    } else {
        const monthFormatter = new Intl.DateTimeFormat('en-US', { timeZone, month: 'short' });
        for (let month = 1; month <= 12; month += 1) {
            const date = getUtcDate({ year: startParts.year, month, day: 1 }, timeZone);
            buckets.push({ key: date.toISOString(), label: monthFormatter.format(date) });
        }
    }

    return { period, timeZone, start, end, groupUnit, buckets };
};

module.exports = { SALES_PERIODS, createSalesPeriod };
