"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseTime = parseTime;
exports.formatTime = formatTime;
exports.formatDate = formatDate;
exports.addMinutesToTime = addMinutesToTime;
exports.isTimeInRange = isTimeInRange;
exports.doTimesOverlap = doTimesOverlap;
exports.getStartOfDay = getStartOfDay;
exports.getEndOfDay = getEndOfDay;
exports.getWeekRange = getWeekRange;
exports.parseDate = parseDate;
const date_fns_1 = require("date-fns");
function parseTime(timeStr) {
    return (0, date_fns_1.parse)(timeStr, 'HH:mm', new Date());
}
function formatTime(date) {
    return (0, date_fns_1.format)(date, 'HH:mm');
}
function formatDate(date) {
    return (0, date_fns_1.format)(date, 'yyyy-MM-dd');
}
function addMinutesToTime(timeStr, minutes) {
    const time = parseTime(timeStr);
    return formatTime((0, date_fns_1.addMinutes)(time, minutes));
}
function isTimeInRange(time, start, end) {
    const timeDate = parseTime(time);
    const startDate = parseTime(start);
    const endDate = parseTime(end);
    return (((0, date_fns_1.isAfter)(timeDate, startDate) || time === start) &&
        (0, date_fns_1.isBefore)(timeDate, endDate));
}
function doTimesOverlap(start1, end1, start2, end2) {
    const s1 = parseTime(start1);
    const e1 = parseTime(end1);
    const s2 = parseTime(start2);
    const e2 = parseTime(end2);
    return (0, date_fns_1.isBefore)(s1, e2) && (0, date_fns_1.isAfter)(e1, s2);
}
function getStartOfDay(date) {
    return (0, date_fns_1.startOfDay)(date);
}
function getEndOfDay(date) {
    return (0, date_fns_1.endOfDay)(date);
}
function getWeekRange(date) {
    return {
        start: (0, date_fns_1.startOfWeek)(date, { weekStartsOn: 1 }),
        end: (0, date_fns_1.endOfWeek)(date, { weekStartsOn: 1 }),
    };
}
function parseDate(dateStr) {
    return (0, date_fns_1.parseISO)(dateStr);
}
//# sourceMappingURL=date.js.map